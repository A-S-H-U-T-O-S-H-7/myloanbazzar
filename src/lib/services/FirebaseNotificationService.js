import { db } from '@/lib/firebase';
import { initializeFirebaseAuth } from '@/lib/firebase';
import { ref, set, push, get, remove, onValue, off } from 'firebase/database';
import { TokenManager } from '@/utils/tokenManager';

export class FirebaseNotificationService {
  
  //getuser token from local storage or token manager
  static _getUserToken() {
    if (typeof window === 'undefined') return null;
    
    const userToken = localStorage.getItem('user_auth_token');
    if (userToken && userToken.length > 20) return userToken;
    
    const tokenData = TokenManager.getToken();
    if (tokenData.token && tokenData.type === 'user') return tokenData.token;
    
    return null;
  }

  //ensure firebase auth is initialized
  static async _ensureAuth() {
    try {
      const userToken = this._getUserToken();
      if (!userToken) return false;
      return await initializeFirebaseAuth(userToken);
    } catch (error) {
      return false;
    }
  }

  //send notification to users
  static async sendNotification({ userIds, subject, message, sender, adminId }) {
    try {
      const isAuth = await this._ensureAuth();
      if (!isAuth) return { success: false, error: 'Firebase auth failed', count: 0 };
      
      const chunkSize = 50;
      let successCount = 0;
      let errorCount = 0;
      
      for (let i = 0; i < userIds.length; i += chunkSize) {
        const chunk = userIds.slice(i, i + chunkSize);
        
        const chunkPromises = chunk.map(async (userId) => {
          try {
            const userNotificationsRef = ref(db, `users/${userId}/notifications`);
            const newNotificationRef = push(userNotificationsRef);
            const firebaseId = newNotificationRef.key;
            
            await set(newNotificationRef, {
              id: firebaseId,
              firebase_id: firebaseId,
              subject,
              message,
              status: 0,
              created_at: new Date().toISOString(),
              sender,
              admin_id: adminId,
              user_id: userId,
            });
            
            successCount++;
            return { success: true, userId, firebaseId };
          } catch (error) {
            errorCount++;
            return { success: false, userId, error: error.message };
          }
        });
        
        await Promise.all(chunkPromises);
      }
      
      return { success: errorCount === 0, count: successCount, errors: errorCount, total: userIds.length };
    } catch (error) {
      return { success: false, error: error.message, count: 0 };
    }
  }

  //getuser notifications from firebase
  static async getUserNotifications(userId) {
    try {
      const isAuth = await this._ensureAuth();
      if (!isAuth || !userId) return { success: false, notifications: [], total: 0 };
      
      const userNotificationsRef = ref(db, `users/${userId}/notifications`);
      const snapshot = await get(userNotificationsRef);
      
      if (!snapshot.exists()) return { success: true, notifications: [], total: 0 };
      
      const notificationsData = snapshot.val();
      const notifications = Object.keys(notificationsData).map(key => ({
        ...notificationsData[key],
        id: key,
        firebase_id: key,
        user_id: userId
      })).sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      
      return { success: true, notifications, total: notifications.length };
    } catch (error) {
      return { success: false, notifications: [], total: 0, error: error.message };
    }
  }

  //delete notification for a user
  static async deleteNotification(userId, notificationId) {
    try {
      const isAuth = await this._ensureAuth();
      if (!isAuth) return { success: false, error: 'Firebase auth failed' };
      
      const notificationRef = ref(db, `users/${userId}/notifications/${notificationId}`);
      await remove(notificationRef);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  //mark as read notification for  user
  static async markAsRead(userId, notificationId) {
    try {
      const isAuth = await this._ensureAuth();
      if (!isAuth) return { success: false, error: 'Firebase auth failed' };
      
      const notificationRef = ref(db, `users/${userId}/notifications/${notificationId}`);
      const snapshot = await get(notificationRef);
      
      if (snapshot.exists()) {
        await set(notificationRef, {
          ...snapshot.val(),
          status: 1,
          updated_at: new Date().toISOString()
        });
      }
      
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  //subsribe to user notifications in real-time
  static subscribeToUserNotifications(userId, callback) {
    if (!userId) {
      callback({ success: false, notifications: [], total: 0, unreadCount: 0 });
      return null;
    }
    
    const userNotificationsRef = ref(db, `users/${userId}/notifications`);
    
    const handleData = (snapshot) => {
      if (!snapshot.exists()) {
        callback({ success: true, notifications: [], total: 0, unreadCount: 0 });
        return;
      }
      
      const data = snapshot.val();
      const notifications = Object.keys(data).map(key => {
        const notif = data[key];
        return {
          id: `firebase_${key}`,
          notification_id: `firebase_${key}`,
          subject: notif.subject || 'No Subject',
          comment: notif.message || '',
          message: notif.message || '',
          status: notif.status === 1,
          created_at: notif.created_at,
          updated_at: notif.updated_at || null,
          sender: notif.admin_name || notif.sender || 'Admin',
          admin_id: notif.admin_id,
          user_id: notif.user_id || userId,
          user_name: notif.user_name || null,
          user_email: notif.user_email || null,
          crnno: notif.crnno || null,
          _source: 'firebase',
          _firebase_key: key
        };
      }).sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      
      callback({
        success: true,
        notifications,
        total: notifications.length,
        unreadCount: notifications.filter(n => !n.status).length
      });
    };
    
    const handleError = (error) => {
      callback({ success: false, notifications: [], total: 0, unreadCount: 0, error: error.message });
    };
    
    onValue(userNotificationsRef, handleData, handleError);
    
    return () => off(userNotificationsRef, 'value', handleData);
  }

  static unsubscribeFromNotifications(unsubscribe) {
    if (typeof unsubscribe === 'function') unsubscribe();
  }
}