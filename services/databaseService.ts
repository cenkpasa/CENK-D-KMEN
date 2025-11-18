
import type { User, Personnel, LeaveRecord, TimeLog } from '../types';
import { samplePersonnel } from './sampleData';

const DB_VERSION = 1;
const DB_VERSION_KEY = 'personnel_app_db_version';
const USERS_KEY = 'personnel_app_users';
const PERSONNEL_KEY = 'personnel_app_personnel';

// Helper to calculate days between two dates
const calculateDays = (startDate: string, endDate: string): number => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    if (isNaN(start.getTime()) || isNaN(end.getTime()) || end < start) return 0;
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1; // Inclusive
    return diffDays;
};

export class DatabaseService {
    public static initDB() {
        const dbVersion = parseInt(localStorage.getItem(DB_VERSION_KEY) || '0', 10);

        if (dbVersion < 1) {
            // Initial setup
            const adminUser: User = { id: 1, username: 'admin', password: '1234', role: 'admin' };
            const standardUser: User = { id: 2, username: 'yusuf', password: '1234', role: 'user', personnelId: '1001' };
            localStorage.setItem(USERS_KEY, JSON.stringify([adminUser, standardUser]));
            localStorage.setItem(PERSONNEL_KEY, JSON.stringify(samplePersonnel));
            localStorage.setItem(DB_VERSION_KEY, String(DB_VERSION));
        }

        // Future migrations can go here
        // if (dbVersion < 2) { ... }
    }
    
    // User Management
    public static getUsers(): User[] {
        return JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    }
    
    public static findUser(username: string): User | undefined {
        return this.getUsers().find(u => u.username === username);
    }
    
    public static createUser(user: Omit<User, 'id'>): User {
        const users = this.getUsers();
        const newUser: User = { ...user, id: Date.now() };
        users.push(newUser);
        localStorage.setItem(USERS_KEY, JSON.stringify(users));
        return newUser;
    }

    public static updateUser(user: User): User {
        const users = this.getUsers();
        const index = users.findIndex(u => u.id === user.id);
        if (index !== -1) {
            users[index] = { ...users[index], ...user };
            localStorage.setItem(USERS_KEY, JSON.stringify(users));
            return users[index];
        }
        throw new Error('User not found');
    }

    public static deleteUser(userId: number): void {
        let users = this.getUsers();
        users = users.filter(u => u.id !== userId);
        localStorage.setItem(USERS_KEY, JSON.stringify(users));
    }
    
    // Personnel Management
    public static getPersonnel(): Personnel[] {
        return JSON.parse(localStorage.getItem(PERSONNEL_KEY) || '[]');
    }
    
    public static getPersonnelById(id: string): Personnel | undefined {
        return this.getPersonnel().find(p => p.id === id);
    }
    
    public static savePersonnel(personnel: Personnel): Personnel {
        let personnelList = this.getPersonnel();
        const existingIndex = personnelList.findIndex(p => p.id === personnel.id);

        if (existingIndex > -1) {
            personnelList[existingIndex] = personnel;
        } else {
            personnelList.push(personnel);
        }
        localStorage.setItem(PERSONNEL_KEY, JSON.stringify(personnelList));
        return personnel;
    }

    public static deletePersonnel(id: string): void {
        let personnelList = this.getPersonnel();
        personnelList = personnelList.filter(p => p.id !== id);
        localStorage.setItem(PERSONNEL_KEY, JSON.stringify(personnelList));
    }
    
    // Leave Management
    public static addLeave(leaveRequest: Omit<LeaveRecord, 'id' | 'status' | 'kacGun'>): LeaveRecord {
        const personnel = this.getPersonnelById(leaveRequest.personnelId);
        if (!personnel) throw new Error("Personnel not found");

        const newLeave: LeaveRecord = { 
            ...leaveRequest, 
            id: `leave_${Date.now()}`,
            status: 'pending',
            kacGun: calculateDays(leaveRequest.startDate, leaveRequest.endDate)
        };
        personnel.leaves.push(newLeave);
        this.savePersonnel(personnel);
        return newLeave;
    }

    public static updateLeaveStatus(leaveId: string, personnelId: string, status: 'approved' | 'rejected'): LeaveRecord {
        const personnel = this.getPersonnelById(personnelId);
        if (!personnel) throw new Error("Personnel not found for status update");

        const leaveIndex = personnel.leaves.findIndex(l => l.id === leaveId);
        if (leaveIndex === -1) throw new Error("Leave record not found");

        personnel.leaves[leaveIndex].status = status;
        this.savePersonnel(personnel);
        return personnel.leaves[leaveIndex];
    }

    // Time Log Management
    public static addTimeLog(log: Omit<TimeLog, 'id'>): TimeLog {
        const personnel = this.getPersonnelById(log.personnelId);
        if (!personnel) throw new Error("Personnel not found");

        const newLog: TimeLog = { ...log, id: `log_${Date.now()}` };
        if(!personnel.timeLogs) personnel.timeLogs = [];
        personnel.timeLogs.push(newLog);
        this.savePersonnel(personnel);
        return newLog;
    }

    public static updateTimeLog(updatedLog: TimeLog): TimeLog {
        const personnel = this.getPersonnelById(updatedLog.personnelId);
        if (!personnel) throw new Error("Personnel not found for time log update");
    
        const logIndex = personnel.timeLogs.findIndex(l => l.id === updatedLog.id);
        if (logIndex === -1) throw new Error("Time log record not found");
    
        personnel.timeLogs[logIndex] = updatedLog;
        this.savePersonnel(personnel);
        return personnel.timeLogs[logIndex];
    }
    
    public static deleteTimeLog(logId: string, personnelId: string): void {
        const personnel = this.getPersonnelById(personnelId);
        if (!personnel) throw new Error("Personnel not found for time log deletion");
    
        personnel.timeLogs = personnel.timeLogs.filter(l => l.id !== logId);
        this.savePersonnel(personnel);
    }
    
    // Batch Import (e.g. from Device)
    public static addTimeLogsBatch(logs: Omit<TimeLog, 'id'>[]): void {
        let personnelList = this.getPersonnel();
        let updated = false;

        logs.forEach(log => {
            const pIndex = personnelList.findIndex(p => p.id === log.personnelId);
            if (pIndex !== -1) {
                const newLog: TimeLog = { ...log, id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 9)}` };
                if (!personnelList[pIndex].timeLogs) personnelList[pIndex].timeLogs = [];
                personnelList[pIndex].timeLogs.push(newLog);
                updated = true;
            }
        });

        if (updated) {
            localStorage.setItem(PERSONNEL_KEY, JSON.stringify(personnelList));
        }
    }

    // Backup & Restore
    public static backupData(): string {
        const data = {
            version: DB_VERSION,
            users: this.getUsers(),
            personnel: this.getPersonnel(),
        };
        return JSON.stringify(data, null, 2);
    }

    public static triggerBackupDownload(): void {
        try {
            const jsonData = this.backupData();
            const blob = new Blob([jsonData], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            const date = new Date().toISOString().slice(0, 10);
            a.download = `personnel_db_backup_${date}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        } catch (error) {
            console.error("Backup failed:", error);
            alert("Yedekleme sırasında bir hata oluştu.");
        }
    }

    public static restoreData(jsonData: string): { success: boolean, message: string } {
        try {
            const data = JSON.parse(jsonData);
            if (data.users && data.personnel) {
                localStorage.setItem(USERS_KEY, JSON.stringify(data.users));
                localStorage.setItem(PERSONNEL_KEY, JSON.stringify(data.personnel));
                localStorage.setItem(DB_VERSION_KEY, String(data.version || DB_VERSION));
                return { success: true, message: 'Veritabanı başarıyla geri yüklendi. Değişiklikleri görmek için lütfen sayfayı yenileyin.' };
            } else {
                throw new Error('Invalid backup file format');
            }
        } catch (error) {
            console.error("Restore failed:", error);
            const message = error instanceof Error ? error.message : 'Bilinmeyen bir hata oluştu.';
            return { success: false, message: `Geri yükleme başarısız oldu: ${message}` };
        }
    }
}
