// ==========================================
// REPOSITIONFLOW SIMPLE - SERVER
// Versão simplificada para Render (gratuito)
// Apenas: Atendente envia planilha → Separador baixa
// ==========================================

require('dotenv').config();

const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const path = require('path');
const cors = require('cors');
const multer = require('multer');
const xlsx = require('xlsx');
const { v4: uuidv4 } = require('uuid');
const fs = require('fs');
const database = require('./database');

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

const PORT = process.env.PORT || 3000;

// Configuração CORS
const corsOptions = {
  origin: '*',
  credentials: true,
  methods: ['GET', 'POST', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
};

// Middleware
app.use(cors(corsOptions));
app.use(express.json());
app.use(express.static('public'));

// Criar diretório de uploads se não existir
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Configuração do Multer para upload de arquivos
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${uuidv4()}-${file.originalname}`;
    cb(null, uniqueName);
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ||
        file.mimetype === 'application/vnd.ms-excel') {
      cb(null, true);
    } else {
      cb(new Error('Apenas arquivos Excel (.xlsx, .xls) são permitidos'));
    }
  }
});

// Armazenamento de usuários conectados (WebSocket)
let users = []; // {id, name, role: 'atendente' | 'separador', ws}

// ==========================================
// WEBSOCKET
// ==========================================

wss.on('connection', (ws) => {
  console.log('🔌 Nova conexão WebSocket');

  ws.on('message', async (message) => {
    try {
      const data = JSON.parse(message);

      if (data.type === 'register') {
        const user = {
          id: uuidv4(),
          name: data.name || 'Anônimo',
          role: data.role,
          ws: ws
        };
        users.push(user);
        console.log(`✅ Usuário registrado: ${user.role} - ${user.name}`);
        
        ws.send(JSON.stringify({
          type: 'registered',
          user: { id: user.id, name: user.name, role: user.role }
        }));

        // Enviar lista de requisições pendentes para separador
        if (user.role === 'separador') {
          const pendingTasks = await database.getAllTasks('pendente');
          ws.send(JSON.stringify({
            type: 'pending_tasks',
            tasks: pendingTasks
          }));
        }
      }
    } catch (error) {
      console.error('❌ Erro ao processar mensagem WebSocket:', error);
    }
  });

  ws.on('close', () => {
    users = users.filter(u => u.ws !== ws);
    console.log('🔌 Conexão WebSocket fechada');
  });

  ws.on('error', (error) => {
    console.error('❌ Erro WebSocket:', error);
  });
});

// Broadcast para todos os clientes conectados
function broadcast(message, filterRole = null) {
  wss.clients.forEach(client => {
    if (client.readyState === WebSocket.OPEN) {
      const user = users.find(u => u.ws === client);
      if (!filterRole || (user && user.role === filterRole)) {
        client.send(JSON.stringify(message));
      }
    }
  });
}

// ==========================================
// FUNÇÕES DE PROCESSAMENTO
// ==========================================

// Processar planilha Excel
function processExcel(filePath) {
  try {
    const workbook = xlsx.readFile(filePath);
    const sheetName = workbook.SheetNames.find(name => name.toLowerCase() === 'reposicao')
                      || workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];

    const data = xlsx.utils.sheet_to_json(worksheet);

    if (data.length === 0) {
      return {
        success: false,
        error: 'Planilha vazia'
      };
    }

    // Processar items
    const items = data.map((row, index) => {
      const sku = getColumnValue(row, [
        'Cod Material', 'Código Material', 'Codigo Material', 'SKU', 'Cód Material'
      ])?.toString() || `ITEM-${index + 1}`;

      const descricao = getColumnValue(row, [
        'Desc Material', 'Descrição', 'Descricao', 'Descrição Material',
        'Descricao Material', 'Material'
      ]) || 'Sem descrição';

      const quantidade = parseInt(getColumnValue(row, [
        'pegar', 'Quantidade', 'Qtd', 'Quantidade Solicitada', 'Quantidade Requerida',
        'Qtd Solicitada', 'Qtd Requerida', 'Quantidade a Pegar', 'Qtd a Pegar'
      ])) || 1;

      const localizacao = [
        row['Coluna'],
        row['Estacao'],
        row['Rack'],
        row['Linha prod alocado'],
        row['Coluna prod alocado']
      ].filter(Boolean).join(' - ') || 'Não informado';

      return {
        sku,
        descricao,
        quantidade,
        localizacao,
        status: 'pendente'
      };
    });

    return {
      success: true,
      items,
      totalItems: items.reduce((sum, item) => sum + item.quantidade, 0),
      uniqueSkus: items.length
    };
  } catch (error) {
    console.error('❌ Erro ao processar Excel:', error);
    return {
      success: false,
      error: `Erro ao processar planilha: ${error.message}`
    };
  }
}

// Helper: Buscar valor de coluna com múltiplas variações
function getColumnValue(row, possibleNames) {
  for (const name of possibleNames) {
    if (row[name] !== undefined && row[name] !== null && row[name] !== '') {
      return row[name];
    }
  }
  return null;
}

// ==========================================
// API ENDPOINTS
// ==========================================

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: process.memoryUsage()
  });
});

// 1. CRIAR NOVA REQUISIÇÃO (Atendente)
app.post('/api/tasks', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Nenhum arquivo enviado' });
    }

    const { attendant_name, store_name, priority } = req.body;

    if (!attendant_name || !store_name) {
      return res.status(400).json({ error: 'Nome do atendente e loja são obrigatórios' });
    }

    // Processar planilha
    const result = processExcel(req.file.path);

    if (!result.success) {
      // Deletar arquivo se processamento falhar
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ error: result.error });
    }

    // Criar tarefa
    const task = {
      id: uuidv4(),
      attendant_name,
      store_name,
      priority: priority || 'media',
      status: 'pendente',
      items: result.items,
      totalItems: result.totalItems,
      uniqueSkus: result.uniqueSkus,
      filename: req.file.filename,
      originalFilename: req.file.originalname,
      filePath: req.file.path,
      createdAt: new Date().toISOString(),
      separator_name: null,
      downloadedAt: null
    };

    // Salvar no banco
    await database.createTask(task);

    // Notificar separadores
    broadcast({
      type: 'new_task',
      task: {
        id: task.id,
        attendant_name: task.attendant_name,
        store_name: task.store_name,
        priority: task.priority,
        totalItems: task.totalItems,
        uniqueSkus: task.uniqueSkus,
        createdAt: task.createdAt
      }
    }, 'separador');

    res.json({
      success: true,
      message: 'Requisição criada com sucesso',
      task: {
        id: task.id,
        attendant_name: task.attendant_name,
        store_name: task.store_name,
        totalItems: task.totalItems,
        uniqueSkus: task.uniqueSkus
      }
    });
  } catch (error) {
    console.error('❌ Erro ao criar tarefa:', error);
    res.status(500).json({ error: 'Erro ao criar requisição' });
  }
});

// 2. LISTAR TAREFAS
app.get('/api/tasks', async (req, res) => {
  try {
    const { status, role } = req.query;

    let tasks;
    if (status) {
      tasks = await database.getAllTasks(status);
    } else {
      tasks = await database.getAllTasks();
    }

    // Remover dados sensíveis como filePath
    tasks = tasks.map(task => ({
      id: task.id,
      attendant_name: task.attendant_name,
      store_name: task.store_name,
      priority: task.priority,
      status: task.status,
      totalItems: task.totalItems,
      uniqueSkus: task.uniqueSkus,
      originalFilename: task.originalFilename,
      createdAt: task.createdAt,
      separator_name: task.separator_name,
      downloadedAt: task.downloadedAt
    }));

    res.json({ tasks });
  } catch (error) {
    console.error('❌ Erro ao listar tarefas:', error);
    res.status(500).json({ error: 'Erro ao listar tarefas' });
  }
});

// 3. OBTER DETALHES DE UMA TAREFA
app.get('/api/tasks/:id', async (req, res) => {
  try {
    const task = await database.getTaskById(req.params.id);

    if (!task) {
      return res.status(404).json({ error: 'Tarefa não encontrada' });
    }

    // Remover filePath por segurança
    const { filePath, ...taskData } = task;

    res.json({ task: taskData });
  } catch (error) {
    console.error('❌ Erro ao obter tarefa:', error);
    res.status(500).json({ error: 'Erro ao obter tarefa' });
  }
});

// 4. DOWNLOAD DA PLANILHA (Separador)
app.get('/api/tasks/:id/download', async (req, res) => {
  try {
    const { separator_name } = req.query;
    const task = await database.getTaskById(req.params.id);

    if (!task) {
      return res.status(404).json({ error: 'Tarefa não encontrada' });
    }

    if (!fs.existsSync(task.filePath)) {
      return res.status(404).json({ error: 'Arquivo não encontrado' });
    }

    // Atualizar status se ainda pendente
    if (task.status === 'pendente') {
      await database.updateTask(req.params.id, {
        status: 'baixado',
        separator_name: separator_name || 'Separador',
        downloadedAt: new Date().toISOString()
      });

      // Notificar atendente
      broadcast({
        type: 'task_downloaded',
        task: {
          id: task.id,
          separator_name: separator_name || 'Separador',
          downloadedAt: new Date().toISOString()
        }
      }, 'atendente');
    }

    // Enviar arquivo
    res.download(task.filePath, task.originalFilename, (err) => {
      if (err) {
        console.error('❌ Erro ao fazer download:', err);
        res.status(500).json({ error: 'Erro ao baixar arquivo' });
      }
    });
  } catch (error) {
    console.error('❌ Erro ao baixar planilha:', error);
    res.status(500).json({ error: 'Erro ao baixar planilha' });
  }
});

// 5. DELETAR TAREFA
app.delete('/api/tasks/:id', async (req, res) => {
  try {
    const task = await database.getTaskById(req.params.id);

    if (!task) {
      return res.status(404).json({ error: 'Tarefa não encontrada' });
    }

    // Deletar arquivo físico
    if (fs.existsSync(task.filePath)) {
      fs.unlinkSync(task.filePath);
    }

    // Deletar do banco
    await database.deleteTask(req.params.id);

    // Notificar todos
    broadcast({
      type: 'task_deleted',
      taskId: req.params.id
    });

    res.json({ success: true, message: 'Tarefa deletada com sucesso' });
  } catch (error) {
    console.error('❌ Erro ao deletar tarefa:', error);
    res.status(500).json({ error: 'Erro ao deletar tarefa' });
  }
});

// ==========================================
// INICIALIZAR SERVIDOR
// ==========================================

server.listen(PORT, () => {
  console.log('🚀 RepositionFlow Simple - Servidor iniciado');
  console.log(`📡 Porta: ${PORT}`);
  console.log(`🌐 URL: http://localhost:${PORT}`);
  console.log('📦 Firebase:', database.useFirestore ? '✅ Conectado' : '⚠️  Memória (sem Firebase)');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('🛑 SIGTERM recebido. Encerrando servidor...');
  server.close(() => {
    console.log('✅ Servidor encerrado');
    process.exit(0);
  });
});
