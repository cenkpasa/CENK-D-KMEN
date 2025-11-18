
export interface User {
    id: number;
    username: string;
    password?: string; // Should not be passed around, but needed for creation/login
    role: 'admin' | 'user';
    personnelId?: string; // Link user to a personnel record
}

export interface Bonus {
    id: string;
    date: string;
    amount: number;
    description: string;
}

export interface Deduction {
    id: string;
    date: string;
    amount: number;
    description: string;
}

export interface Personnel {
    id: string; // T.C. Kimlik No
    sicilNo: string;
    adSoyad: string;
    gorevi: string;
    rafNo?: string;
    dogumTarihi?: string;
    dogumYeri?: string;
    iseGirisTarihi?: string;
    istenAyrilisTarihi?: string;
    istenAyrilisNedeni?: string;
    sgkNo?: string;
    babaAdi?: string;
    kayitTarihi?: string;
    resim?: string; // Base64 string for image
    leaves: LeaveRecord[];
    timeLogs: TimeLog[];
    baseSalary?: number;
    hourlyRate?: number;
    bonuses?: Bonus[];
    deductions?: Deduction[];
}

export interface LeaveRecord {
    id: string;
    personnelId: string;
    startDate: string;
    endDate: string;
    izinCesidi: string;
    kacGun: number;
    aciklama: string;
    status: 'pending' | 'approved' | 'rejected';
}

export interface TimeLog {
    id: string;
    personnelId: string;
    date: string;
    checkIn: string;
    checkOut: string;
}

export interface AppContextType {
    currentUser: User | null;
    login: (user: User) => void;
    logout: () => void;
}
