
import React, { useMemo } from 'react';
import type { Personnel, LeaveRecord } from '../types';
import { DatabaseService } from '../services/databaseService';

interface LeaveManagementProps {
    allPersonnel: Personnel[];
    onUpdate: () => void;
}

const LeaveManagement: React.FC<LeaveManagementProps> = ({ allPersonnel, onUpdate }) => {
    
    const pendingRequests = useMemo(() => {
        const requests: (LeaveRecord & { adSoyad: string })[] = [];
        allPersonnel.forEach(p => {
            p.leaves.forEach(l => {
                if (l.status === 'pending') {
                    requests.push({ ...l, adSoyad: p.adSoyad });
                }
            });
        });
        return requests.sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime());
    }, [allPersonnel]);

    const handleApprove = (leave: LeaveRecord) => {
        if(window.confirm(`${leave.personnelId} ID'li personelin izin talebini onaylamak istediğinizden emin misiniz?`)){
            DatabaseService.updateLeaveStatus(leave.id, leave.personnelId, 'approved');
            onUpdate();
        }
    };

    const handleReject = (leave: LeaveRecord) => {
         if(window.confirm(`${leave.personnelId} ID'li personelin izin talebini reddetmek istediğinizden emin misiniz?`)){
            DatabaseService.updateLeaveStatus(leave.id, leave.personnelId, 'rejected');
            onUpdate();
        }
    };

    return (
        <div className="p-2 border bg-gray-200 shadow-inner">
            <h2 className="font-bold border-b pb-1 mb-2">BEKLEYEN İZİN TALEPLERİ</h2>
            {pendingRequests.length > 0 ? (
                <div className="h-48 overflow-y-auto bg-white border">
                    <table className="w-full text-left text-xs">
                        <thead className="bg-gray-100 sticky top-0">
                            <tr>
                                <th className="p-1 border-b">Personel</th>
                                <th className="p-1 border-b">Başlangıç</th>
                                <th className="p-1 border-b">Bitiş</th>
                                <th className="p-1 border-b">Gün</th>
                                <th className="p-1 border-b">Tür</th>
                                <th className="p-1 border-b">Açıklama</th>
                                <th className="p-1 border-b text-center">Eylemler</th>
                            </tr>
                        </thead>
                        <tbody>
                            {pendingRequests.map(req => (
                                <tr key={req.id}>
                                    <td className="p-1 border-b">{req.adSoyad}</td>
                                    <td className="p-1 border-b">{new Date(req.startDate).toLocaleDateString('tr-TR')}</td>
                                    <td className="p-1 border-b">{new Date(req.endDate).toLocaleDateString('tr-TR')}</td>
                                    <td className="p-1 border-b">{req.kacGun}</td>
                                    <td className="p-1 border-b">{req.izinCesidi}</td>
                                    <td className="p-1 border-b truncate" title={req.aciklama}>{req.aciklama}</td>
                                    <td className="p-1 border-b text-center">
                                        <button onClick={() => handleApprove(req)} className="px-2 py-0.5 text-xs bg-green-500 text-white rounded hover:bg-green-600 mr-1">Onayla</button>
                                        <button onClick={() => handleReject(req)} className="px-2 py-0.5 text-xs bg-red-500 text-white rounded hover:bg-red-600">Reddet</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            ) : (
                <p className="text-center text-gray-500 py-4">Onay bekleyen izin talebi bulunmamaktadır.</p>
            )}
        </div>
    );
};

export default LeaveManagement;
