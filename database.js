// ==========================================
// DATABASE MODULE - FIREBASE FIRESTORE
// Versão simplificada
// ==========================================

const admin = require('firebase-admin');

// Inicializar Firebase Admin
function initializeFirebase() {
  try {
    if (!process.env.FIREBASE_PROJECT_ID) {
      console.warn('⚠️  Firebase não configurado. Usando armazenamento em memória.');
      return null;
    }

    // Usar JSON completo (recomendado)
    if (process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON) {
      console.log('🔑 Usando GOOGLE_APPLICATION_CREDENTIALS_JSON');
      const serviceAccount = JSON.parse(process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON);

      admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
      });
    } else {
      throw new Error('GOOGLE_APPLICATION_CREDENTIALS_JSON não configurada');
    }

    console.log('✅ Firebase Firestore conectado!');
    return admin.firestore();
  } catch (error) {
    console.error('❌ Erro ao conectar Firebase:', error.message);
    console.warn('⚠️  Usando armazenamento em memória como fallback.');
    return null;
  }
}

const db = initializeFirebase();

// ==========================================
// DATABASE CLASS
// ==========================================

class Database {
  constructor() {
    this.useFirestore = !!db;
    // Fallback: armazenamento em memória
    this.memoryTasks = [];
  }

  // ==========================================
  // TASKS - CREATE
  // ==========================================

  async createTask(taskData) {
    if (this.useFirestore) {
      try {
        const docRef = db.collection('tasks').doc(taskData.id);
        await docRef.set({
          ...taskData,
          createdAt: admin.firestore.FieldValue.serverTimestamp(),
          updatedAt: admin.firestore.FieldValue.serverTimestamp()
        });
        return taskData;
      } catch (error) {
        console.error('Erro ao criar task no Firestore:', error);
        throw error;
      }
    } else {
      // Fallback: memória
      this.memoryTasks.push(taskData);
      return taskData;
    }
  }

  // ==========================================
  // TASKS - READ
  // ==========================================

  async getTaskById(taskId) {
    if (this.useFirestore) {
      try {
        const doc = await db.collection('tasks').doc(taskId).get();
        if (!doc.exists) {
          return null;
        }
        return { id: doc.id, ...doc.data() };
      } catch (error) {
        console.error('Erro ao buscar task no Firestore:', error);
        throw error;
      }
    } else {
      // Fallback: memória
      return this.memoryTasks.find(t => t.id === taskId) || null;
    }
  }

  async getAllTasks(statusFilter = null) {
    if (this.useFirestore) {
      try {
        let query = db.collection('tasks');
        
        if (statusFilter) {
          query = query.where('status', '==', statusFilter);
        }
        
        query = query.orderBy('createdAt', 'desc');
        
        const snapshot = await query.get();
        const tasks = [];
        snapshot.forEach(doc => {
          tasks.push({ id: doc.id, ...doc.data() });
        });
        return tasks;
      } catch (error) {
        console.error('Erro ao listar tasks no Firestore:', error);
        throw error;
      }
    } else {
      // Fallback: memória
      let tasks = [...this.memoryTasks];
      if (statusFilter) {
        tasks = tasks.filter(t => t.status === statusFilter);
      }
      return tasks.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }
  }

  // ==========================================
  // TASKS - UPDATE
  // ==========================================

  async updateTask(taskId, updates) {
    if (this.useFirestore) {
      try {
        const docRef = db.collection('tasks').doc(taskId);
        await docRef.update({
          ...updates,
          updatedAt: admin.firestore.FieldValue.serverTimestamp()
        });
        return { id: taskId, ...updates };
      } catch (error) {
        console.error('Erro ao atualizar task no Firestore:', error);
        throw error;
      }
    } else {
      // Fallback: memória
      const taskIndex = this.memoryTasks.findIndex(t => t.id === taskId);
      if (taskIndex === -1) {
        throw new Error('Task não encontrada');
      }
      this.memoryTasks[taskIndex] = {
        ...this.memoryTasks[taskIndex],
        ...updates
      };
      return this.memoryTasks[taskIndex];
    }
  }

  // ==========================================
  // TASKS - DELETE
  // ==========================================

  async deleteTask(taskId) {
    if (this.useFirestore) {
      try {
        await db.collection('tasks').doc(taskId).delete();
        return true;
      } catch (error) {
        console.error('Erro ao deletar task no Firestore:', error);
        throw error;
      }
    } else {
      // Fallback: memória
      const taskIndex = this.memoryTasks.findIndex(t => t.id === taskId);
      if (taskIndex === -1) {
        throw new Error('Task não encontrada');
      }
      this.memoryTasks.splice(taskIndex, 1);
      return true;
    }
  }
}

module.exports = new Database();
