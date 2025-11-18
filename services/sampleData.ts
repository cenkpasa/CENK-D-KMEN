
import type { Personnel } from '../types';

export const samplePersonnel: Personnel[] = [
    {
        id: "1001",
        sicilNo: "845554",
        adSoyad: "Yusuf",
        gorevi: "Sosyal Bilgiler",
        leaves: [
            { id: 'l1', personnelId: '1001', startDate: '2024-07-10', endDate: '2024-07-14', izinCesidi: 'Yıllık İzin', kacGun: 5, aciklama: 'Tatil', status: 'approved' },
            { id: 'l2', personnelId: '1001', startDate: '2024-05-02', endDate: '2024-05-05', izinCesidi: 'Rapor', kacGun: 4, aciklama: 'Hastalık', status: 'approved' },
            { id: 'l5', personnelId: '1001', startDate: '2024-08-01', endDate: '2024-08-02', izinCesidi: 'Mazeret İzni', kacGun: 2, aciklama: 'Ailevi neden', status: 'pending' }
        ],
        timeLogs: [
            { id: 't1', personnelId: '1001', date: '2024-07-22', checkIn: '09:00', checkOut: '18:30' },
            { id: 't2', personnelId: '1001', date: '2024-07-23', checkIn: '08:55', checkOut: '17:00' },
            { id: 't3', personnelId: '1001', date: '2024-07-24', checkIn: '09:00', checkOut: '17:05' },
        ],
        dogumTarihi: '1985-01-01',
        dogumYeri: 'ANKARA',
        iseGirisTarihi: '2010-09-01',
        istenAyrilisNedeni: '',
        babaAdi: 'MEHMET',
        sgkNo: '123456789',
        baseSalary: 45000,
        hourlyRate: 250,
        bonuses: [
            { id: 'b1', date: '2024-07-31', amount: 5000, description: 'Performans Primi' }
        ],
        deductions: [
             { id: 'd1', date: '2024-07-15', amount: 1000, description: 'Maaş Avansı' }
        ]
    },
    {
        id: "1002",
        sicilNo: "845554",
        adSoyad: "Deniz",
        gorevi: "Türkçe",
        leaves: [],
        timeLogs: [],
        dogumTarihi: '1990-01-01',
        dogumYeri: 'İSTANBUL',
        iseGirisTarihi: '2012-03-15',
        istenAyrilisNedeni: '',
        babaAdi: 'AHMET',
        sgkNo: '987654321',
        baseSalary: 42000,
        hourlyRate: 230,
        bonuses: [],
        deductions: []
    },
    {
        id: "1003",
        sicilNo: "845553",
        adSoyad: "Hamdi",
        gorevi: "Din Kült. ve Ahl.Bil.",
        leaves: [
            { id: 'l3', personnelId: '1003', startDate: '2024-06-20', endDate: '2024-06-21', izinCesidi: 'Rapor', kacGun: 2, aciklama: 'Kontrol', status: 'approved' }
        ],
        timeLogs: [],
        dogumTarihi: '1982-01-01',
        dogumYeri: 'İZMİR',
        iseGirisTarihi: '2008-11-20',
        istenAyrilisNedeni: '',
        babaAdi: 'HASAN',
        sgkNo: '564738291',
        baseSalary: 48000,
        hourlyRate: 280,
        bonuses: [],
        deductions: []
    },
    {
        id: "1004",
        sicilNo: "845552",
        adSoyad: "Adem",
        gorevi: "Görsel Sanatlar",
        leaves: [],
        timeLogs: [],
        dogumTarihi: '1992-01-01',
        dogumYeri: 'BURSA',
        iseGirisTarihi: '2015-01-10',
        istenAyrilisNedeni: '',
        babaAdi: 'HÜSEYİN',
        sgkNo: '345678901',
        baseSalary: 40000,
        hourlyRate: 220,
        bonuses: [],
        deductions: []
    },
    {
        id: "1005",
        sicilNo: "845551",
        adSoyad: "Özlem",
        gorevi: "Müzik",
        leaves: [
            { id: 'l4', personnelId: '1005', startDate: '2024-01-15', endDate: '2024-01-21', izinCesidi: 'Yıllık İzin', kacGun: 7, aciklama: 'Yurtdışı gezisi', status: 'approved' }
        ],
        timeLogs: [],
        dogumTarihi: '1988-01-01',
        dogumYeri: 'ANTALYA',
        iseGirisTarihi: '2011-07-05',
        istenAyrilisNedeni: '',
        babaAdi: 'MUSTAFa',
        sgkNo: '234567890',
        baseSalary: 43000,
        hourlyRate: 240,
        bonuses: [],
        deductions: []
    }
];