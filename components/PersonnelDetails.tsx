
import React, { useState, useEffect, useContext } from 'react';
import type { Personnel } from '../types';
import { DatabaseService } from '../services/databaseService';
import { AppContext } from '../contexts/AppContext';

interface PersonnelDetailsProps {
    personnel: Personnel;
    onUpdate: () => void;
}

const defaultAvatar = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0iI2NjYyIgY2xhc3M9InctNiBoLTYiPjxwYXRoIGZpbGwtcnVsZT0iZXZlbm9kZCIgZD0iTTcuNSA2YTQuNSA0LjUgMCAxMSw5IDBWOWE2IDYgMCAxMC0xMiAwVjZhNC41IDQuNSAwIDAxLDQuNS00LjV6bS43NSAxMi4zNzVhLjc1Ljc1IDAgMDAtMS41IDB2Ljc1YzAsNC4xNCAzLjM2IDcuNSA3LjUgNy41czcuNS0zLjM2IDcuNS03LjV2LS43NWEuNzUuNzUgMCAwMC0xLjUgMHYuNzVjMCwzLjMxLTIuNjksNi02LDZzLTYtMi42OS02LTZ2LS43NXoiIGNsaXAtcnVsZT0iZXZlbm9kZCIgLz48L3N2Zz4=';


const PersonnelDetails: React.FC<PersonnelDetailsProps> = ({ personnel, onUpdate }) => {
    const [formData, setFormData] = useState<Personnel>(personnel);
    const [isNew, setIsNew] = useState(false);
    const { currentUser } = useContext(AppContext);

    useEffect(() => {
        setFormData(personnel);
        setIsNew(false);
    }, [personnel]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        setFormData({ 
            ...formData, 
            [name]: type === 'number' ? parseFloat(value) || 0 : value 
        });
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const reader = new FileReader();
            reader.onload = (event) => {
                setFormData({ ...formData, resim: event.target?.result as string });
            };
            reader.readAsDataURL(e.target.files[0]);
        }
    };
    
    const handleSave = () => {
        if (isNew && currentUser?.role !== 'admin') {
            alert('Yeni kayıt oluşturma yetkiniz yok.');
            return;
        }
        DatabaseService.savePersonnel(formData);
        onUpdate();
        alert('Personel bilgileri kaydedildi.');
        setIsNew(false);
    }
    
    const handleDelete = () => {
        if (currentUser?.role !== 'admin') {
            alert('Bu işlem için yetkiniz yok.');
            return;
        }
        if (window.confirm(`${formData.adSoyad} personelini silmek istediğinizden emin misiniz?`)) {
            DatabaseService.deletePersonnel(formData.id);
            onUpdate();
            alert('Personel silindi.');
        }
    }
    
    const handleNew = () => {
         if (currentUser?.role !== 'admin') {
            alert('Bu işlem için yetkiniz yok.');
            return;
        }
        const newId = `T${Date.now().toString().slice(-6)}`;
        const newSicil = Date.now().toString().slice(-6);
        setFormData({
            id: newId,
            sicilNo: newSicil,
            adSoyad: '',
            gorevi: '',
            leaves: [],
            timeLogs: [],
            bonuses: [],
            deductions: [],
            baseSalary: 0,
            hourlyRate: 0,
        });
        setIsNew(true);
    }

    const inputStyle = "w-full bg-white border border-gray-400 px-1 py-0.5";

    return (
        <div className="p-2 border bg-gray-200 shadow-inner">
            <h2 className="font-bold border-b pb-1 mb-2">PERSONEL ARŞİVİ</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2 grid grid-cols-2 gap-x-4 gap-y-2 content-start">
                    <label>T.C. Kimlik No</label><input type="text" value={formData.id} name="id" onChange={handleChange} className={inputStyle} readOnly={!isNew} />
                    <label>Sicil No</label><input type="text" value={formData.sicilNo} name="sicilNo" onChange={handleChange} className={inputStyle} />
                    <label>Ad Soyad</label><input type="text" value={formData.adSoyad} name="adSoyad" onChange={handleChange} className={inputStyle} />
                    <label>Görevi</label><input type="text" value={formData.gorevi} name="gorevi" onChange={handleChange} className={inputStyle} />
                    <label>Raf No</label><input type="text" value={formData.rafNo || ''} name="rafNo" onChange={handleChange} className={inputStyle} />
                    <label>Sgk No</label><input type="text" value={formData.sgkNo || ''} name="sgkNo" onChange={handleChange} className={inputStyle} />
                    <label>Baba Adı</label><input type="text" value={formData.babaAdi || ''} name="babaAdi" onChange={handleChange} className={inputStyle} />
                    <label>Doğum Tarihi</label><input type="date" value={formData.dogumTarihi || ''} name="dogumTarihi" onChange={handleChange} className={inputStyle} />
                    <label>Doğum Yeri</label><input type="text" value={formData.dogumYeri || ''} name="dogumYeri" onChange={handleChange} className={inputStyle} />
                    <label>İşe Giriş Tarihi</label><input type="date" value={formData.iseGirisTarihi || ''} name="iseGirisTarihi" onChange={handleChange} className={inputStyle} />
                    <label>İşten Ayrılış Tarihi</label><input type="date" value={formData.istenAyrilisTarihi || ''} name="istenAyrilisTarihi" onChange={handleChange} className={inputStyle} />
                    <label>İşten Ayrılış Nedeni</label><input type="text" value={formData.istenAyrilisNedeni || ''} name="istenAyrilisNedeni" onChange={handleChange} className={inputStyle} />
                    <label>Kayıt Tarihi</label><input type="date" value={formData.kayitTarihi || ''} name="kayitTarihi" onChange={handleChange} className={inputStyle} />
                     {currentUser?.role === 'admin' && (
                        <>
                            <hr className="col-span-2 my-1 border-gray-400" />
                            <label className="font-semibold">Aylık Brüt Maaş (TL)</label><input type="number" value={formData.baseSalary || 0} name="baseSalary" onChange={handleChange} className={inputStyle} />
                            <label className="font-semibold">Saatlik Ücret (TL)</label><input type="number" value={formData.hourlyRate || 0} name="hourlyRate" onChange={handleChange} className={inputStyle} />
                        </>
                    )}
                </div>
                <div className="flex flex-col items-center">
                    <div className="w-40 h-48 border-2 border-gray-400 bg-white flex items-center justify-center">
                        <img src={formData.resim || defaultAvatar} alt="personel" className="w-full h-full object-cover" />
                    </div>
                     <input type="file" accept="image/*" onChange={handleFileChange} className="mt-2 text-xs w-full"/>
                </div>
            </div>
             <div className="mt-4 flex space-x-2 border-t pt-2 justify-center">
                {currentUser?.role === 'admin' && <button onClick={handleNew} className="px-4 py-1 bg-gray-300 border border-gray-400 rounded shadow-sm hover:bg-gray-400">Yeni Kayıt</button>}
                <button onClick={handleSave} className="px-4 py-1 bg-gray-300 border border-gray-400 rounded shadow-sm hover:bg-gray-400">Kaydet</button>
                {currentUser?.role === 'admin' && <button onClick={handleDelete} className="px-4 py-1 bg-gray-300 border border-gray-400 rounded shadow-sm hover:bg-gray-400">Sil</button>}
                <button className="px-4 py-1 bg-gray-300 border border-gray-400 rounded shadow-sm hover:bg-gray-400">Kapat</button>
            </div>
        </div>
    );
};

export default PersonnelDetails;
