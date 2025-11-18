
import React, { useState, useEffect, useCallback, useContext } from 'react';
import type { Personnel } from '../types';
import { DatabaseService } from '../services/databaseService';
import PersonnelTable from '../components/PersonnelTable';
import PersonnelDetails from '../components/PersonnelDetails';
import LeaveTracker from '../components/LeaveTracker';
import TimeLogTracker from '../components/TimeLogTracker';
import Reporting from '../components/Reporting';
import UserManagementScreen from './UserManagementScreen';
import LeaveManagement from '../components/LeaveManagement';
import DeviceIntegration from '../components/DeviceIntegration';
import { AppContext } from '../contexts/AppContext';

const MainScreen: React.FC = () => {
    const [personnelList, setPersonnelList] = useState<Personnel[]>([]);
    const [allPersonnelForReport, setAllPersonnelForReport] = useState<Personnel[]>([]);
    const [selectedPersonnel, setSelectedPersonnel] = useState<Personnel | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [showUserManagement, setShowUserManagement] = useState(false);
    const [showDeviceIntegration, setShowDeviceIntegration] = useState(false);
    const { currentUser, logout } = useContext(AppContext);

    const loadPersonnel = useCallback(() => {
        const allData = DatabaseService.getPersonnel();
        setAllPersonnelForReport(allData); // For admin reporting

        let displayData = allData;
        if (currentUser?.role === 'user' && currentUser.personnelId) {
            displayData = allData.filter(p => p.id === currentUser.personnelId);
        }
        setPersonnelList(displayData);

        if (displayData.length > 0) {
            // If a personnel is already selected, try to find it in the new list.
            // Otherwise, select the first one.
            const currentSelectionExists = selectedPersonnel && displayData.some(p => p.id === selectedPersonnel.id);
            if (!currentSelectionExists) {
                setSelectedPersonnel(displayData[0]);
            }
        } else {
            setSelectedPersonnel(null);
        }
    }, [currentUser, selectedPersonnel]);

    useEffect(() => {
        loadPersonnel();
    }, [loadPersonnel]);

    const handleSelectPersonnel = (personnel: Personnel) => {
        setSelectedPersonnel(personnel);
    };

    const handleDataUpdate = () => {
        loadPersonnel();
        // After an update, re-select the currently selected personnel to get fresh data
        if (selectedPersonnel) {
             const allData = DatabaseService.getPersonnel();
             const updatedSelected = allData.find(p => p.id === selectedPersonnel.id);
             setSelectedPersonnel(updatedSelected || null);
        }
    };

    const handleBackup = () => {
        DatabaseService.triggerBackupDownload();
        alert('Veritabanı yedeği başarıyla indirildi.');
    };

    const handleRestore = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.files && event.target.files[0]) {
            if (!window.confirm('Mevcut veritabanını yedekten geri yüklemek istediğinizden emin misiniz? Bu işlem geri alınamaz.')) {
                return;
            }
            const file = event.target.files[0];
            const reader = new FileReader();
            reader.onload = (e) => {
                const result = e.target?.result;
                if (typeof result === 'string') {
                    const { success, message } = DatabaseService.restoreData(result);
                    alert(message);
                    if (success) {
                        // Reload data to reflect restored state
                        loadPersonnel();
                    }
                }
            };
            reader.readAsText(file);
             // Reset file input to allow restoring the same file again
            event.target.value = '';
        }
    };
    
    const filteredPersonnel = personnelList.filter(p =>
        p.adSoyad.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.sicilNo.includes(searchTerm) ||
        p.id.includes(searchTerm)
    );

    return (
        <div className="p-2 min-h-screen bg-[#ECE9D8] text-black text-sm">
             <div className="flex justify-between items-center bg-gradient-to-b from-[#0A246A] to-[#A6CAF0] p-1 text-white shadow-md">
                 <h1 className="font-bold">PERSONEL RAPOR - İZİN TAKİP PROGRAMI</h1>
                 <div className="flex items-center space-x-2">
                    {currentUser?.role === 'admin' && (
                        <>
                            <button onClick={() => setShowDeviceIntegration(true)} className="px-3 py-1 bg-purple-600 hover:bg-purple-700 rounded border border-purple-800 flex items-center gap-1">
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 21L3 16.5m0 0L7.5 12M3 16.5h13.5m0-13.5L21 7.5m0 0L16.5 12M21 7.5H7.5" />
                                </svg>
                                Cihaz Bağlantısı
                            </button>
                            <button onClick={() => setShowUserManagement(true)} className="px-3 py-1 bg-green-600 hover:bg-green-700 rounded border border-green-800">Kullanıcı Yönetimi</button>
                            <button onClick={handleBackup} className="px-3 py-1 bg-blue-600 hover:bg-blue-700 rounded border border-blue-800">Yedekle</button>
                            <label className="cursor-pointer px-3 py-1 bg-yellow-500 hover:bg-yellow-600 rounded border border-yellow-700">
                                Geri Yükle
                                <input type="file" onChange={handleRestore} className="hidden" accept=".json,application/json" />
                            </label>
                        </>
                    )}
                    <button onClick={logout} className="px-3 py-1 bg-red-500 hover:bg-red-600 rounded border border-red-700">Çıkış Yap</button>
                </div>
            </div>
            
            {showDeviceIntegration && (
                <DeviceIntegration 
                    onClose={() => setShowDeviceIntegration(false)} 
                    onUpdate={handleDataUpdate}
                    allPersonnel={allPersonnelForReport}
                />
            )}

            {showUserManagement ? (
                <UserManagementScreen onClose={() => setShowUserManagement(false)} onUpdate={handleDataUpdate} />
            ) : (
            <>
                <div className="mt-2 p-2 border bg-gray-200 shadow-inner">
                    <PersonnelTable
                        personnelList={filteredPersonnel}
                        onSelectPersonnel={handleSelectPersonnel}
                        selectedPersonnelId={selectedPersonnel?.id || ''}
                    />
                </div>

                {currentUser?.role === 'admin' && (
                    <div className="mt-2 p-2 border bg-gray-200 shadow-inner flex items-center space-x-2">
                        <label className="font-bold">PERSONEL ARA:</label>
                        <input 
                            type="text" 
                            className="border border-gray-400 px-2 py-1 w-64 bg-white" 
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                        <button className="px-4 py-1 bg-gray-300 border border-gray-400 rounded shadow-sm hover:bg-gray-400" onClick={() => setSearchTerm('')}>TÜM PERSONELLER</button>
                    </div>
                )}
                
                {currentUser?.role === 'admin' && (
                    <div className="mt-2">
                        <LeaveManagement allPersonnel={allPersonnelForReport} onUpdate={handleDataUpdate} />
                    </div>
                )}


                <div className="mt-2 grid grid-cols-1 lg:grid-cols-2 gap-2">
                    <div className="flex flex-col gap-2">
                        {selectedPersonnel && <LeaveTracker personnel={selectedPersonnel} onUpdate={handleDataUpdate} />}
                        {selectedPersonnel && <TimeLogTracker personnel={selectedPersonnel} onUpdate={handleDataUpdate} />}
                        <Reporting personnelList={currentUser?.role === 'admin' ? allPersonnelForReport : personnelList} />
                    </div>
                    {selectedPersonnel && <PersonnelDetails personnel={selectedPersonnel} onUpdate={handleDataUpdate} />}
                </div>
                <div className="mt-2 p-2 border bg-gray-200 shadow-inner text-xs text-gray-600">
                    <strong>Not:</strong> Programı kullanırken önce öğretmen seçimini daha sonra tarih, izin çeşidini ve gün sayısını yazıp, KAYDET düğmesine tıklamanız gerekmektedir.
                </div>
            </>
            )}
        </div>
    );
};

export default MainScreen;
