
import React, { useMemo, useState } from 'react';
import type { LeaveRecord, Personnel } from '../types';
import { DatabaseService } from '../services/databaseService';

interface LeaveTrackerProps {
    personnel: Personnel;
    onUpdate: () => void;
}

const statusStyles = {
    pending: 'bg-yellow-200 text-yellow-800',
    approved: 'bg-green-200 text-green-800',
    rejected: 'bg-red-200 text-red-800',
};
const statusText = {
    pending: 'Beklemede',
    approved: 'Onaylandı',
    rejected: 'Reddedildi',
};

const LeaveTracker: React.FC<LeaveTrackerProps> = ({ personnel, onUpdate }) => {
    const [newLeave, setNewLeave] = useState({ startDate: '', endDate: '', izinCesidi: 'Yıllık İzin', aciklama: '' });

    const leaveSummary = useMemo(() => {
        const approvedLeaves = personnel.leaves.filter(l => l.status === 'approved');
        const totalLeave = approvedLeaves.reduce((sum, leave) => sum + leave.kacGun, 0);
        // Mocked logic for kesilen/kesilecek gün
        const kesilenGun = approvedLeaves.filter(l => l.izinCesidi === 'Rapor').length > 0 ? 2 : 0;
        const kesilecekGun = totalLeave - kesilenGun;
        // Mocked Kalan İzin Hakkı
        const kalanIzinHakki = 20 - totalLeave > 0 ? 20 - totalLeave : 0;
        return { totalLeave, kesilenGun, kesilecekGun, kalanIzinHakki };
    }, [personnel]);

    const handleAddLeave = () => {
        if (!newLeave.startDate || !newLeave.endDate) {
            alert('Lütfen geçerli bir başlangıç ve bitiş tarihi girin.');
            return;
        }
        if (new Date(newLeave.startDate) > new Date(newLeave.endDate)) {
            alert('Başlangıç tarihi bitiş tarihinden sonra olamaz.');
            return;
        }
        DatabaseService.addLeave({
            personnelId: personnel.id,
            ...newLeave
        });
        onUpdate();
        setNewLeave({ startDate: '', endDate: '', izinCesidi: 'Yıllık İzin', aciklama: '' });
        alert('İzin talebi gönderildi.');
    };

    return (
        <div className="p-2 border bg-gray-200 shadow-inner flex flex-col gap-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                <div className="p-2 border bg-gray-100 shadow-inner">
                    <h2 className="font-bold border-b pb-1 mb-2">BİLGİLER (Onaylanmış İzinler)</h2>
                    <div className="space-y-1">
                        <div className="flex"><span className="w-32 font-semibold">ADI-SOYADI</span>: <span className="ml-2 text-blue-700 font-bold">{personnel.adSoyad}</span></div>
                        <div className="flex"><span className="w-32 font-semibold">RAPOR TOPLAMI</span>: <span className="ml-2 text-blue-700 font-bold">{leaveSummary.totalLeave} Gün</span></div>
                        <div className="flex"><span className="w-32 font-semibold">KESİLEN TOPLAM</span>: <span className="ml-2 text-red-600 font-bold">{leaveSummary.kesilenGun} Gün</span></div>
                        <div className="flex"><span className="w-32 font-semibold">KESİLECEK GÜN</span>: <span className="ml-2 text-red-600 font-bold">{leaveSummary.kesilecekGun} Gün</span></div>
                        <div className="flex"><span className="w-32 font-semibold">KALAN İZİN HAKKI</span>: <span className="ml-2 text-green-700 font-bold">{leaveSummary.kalanIzinHakki} Gün</span></div>
                    </div>
                </div>
                <div className="p-2 border bg-gray-100 shadow-inner">
                    <h2 className="font-bold border-b pb-1 mb-2">YENİ İZİN TALEBİ</h2>
                    <div className="space-y-2">
                        <div className="grid grid-cols-3 items-center"><label>BAŞLANGIÇ :</label><input type="date" value={newLeave.startDate} onChange={e => setNewLeave({...newLeave, startDate: e.target.value})} className="col-span-2 border border-gray-400 px-1 bg-white" /></div>
                        <div className="grid grid-cols-3 items-center"><label>BİTİŞ :</label><input type="date" value={newLeave.endDate} onChange={e => setNewLeave({...newLeave, endDate: e.target.value})} className="col-span-2 border border-gray-400 px-1 bg-white" /></div>
                        <div className="grid grid-cols-3 items-center"><label>İZİN ÇEŞİDİ :</label><select value={newLeave.izinCesidi} onChange={e => setNewLeave({...newLeave, izinCesidi: e.target.value})} className="col-span-2 border border-gray-400 px-1 bg-white"><option>Yıllık İzin</option><option>Rapor</option><option>Mazeret İzni</option><option>Ücretsiz İzin</option></select></div>
                        <div className="grid grid-cols-3 items-center"><label>AÇIKLAMA :</label><input type="text" value={newLeave.aciklama} onChange={e => setNewLeave({...newLeave, aciklama: e.target.value})} className="col-span-2 border border-gray-400 px-1 bg-white" /></div>
                        <div className="text-right"><button onClick={handleAddLeave} className="px-4 py-1 bg-blue-500 text-white font-bold rounded shadow-md border border-blue-700 hover:bg-blue-600">TALEP GÖNDER</button></div>
                    </div>
                </div>
            </div>
            <div>
                 <h2 className="font-bold border-b pb-1 mb-2">İZİN TALEPLERİM</h2>
                 <div className="h-40 overflow-y-auto bg-white border p-1">
                    {personnel.leaves.length > 0 ? (
                        <table className="w-full text-left text-xs">
                            <thead>
                                <tr className="bg-gray-100">
                                    <th className="p-1 border-b">Başlangıç</th>
                                    <th className="p-1 border-b">Bitiş</th>
                                    <th className="p-1 border-b">Gün</th>
                                    <th className="p-1 border-b">Tür</th>
                                    <th className="p-1 border-b">Durum</th>
                                </tr>
                            </thead>
                            <tbody>
                                {[...personnel.leaves].sort((a,b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime()).map((leave: LeaveRecord) => (
                                    <tr key={leave.id}>
                                        <td className="p-1 border-b">{new Date(leave.startDate).toLocaleDateString('tr-TR')}</td>
                                        <td className="p-1 border-b">{new Date(leave.endDate).toLocaleDateString('tr-TR')}</td>
                                        <td className="p-1 border-b">{leave.kacGun}</td>
                                        <td className="p-1 border-b">{leave.izinCesidi}</td>
                                        <td className="p-1 border-b">
                                            <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${statusStyles[leave.status]}`}>
                                                {statusText[leave.status]}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                        <p className="text-center text-gray-500 mt-4">İzin talebi bulunamadı.</p>
                    )}
                 </div>
            </div>
        </div>
    );
};

export default LeaveTracker;