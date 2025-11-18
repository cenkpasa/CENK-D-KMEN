
import React, { useState } from 'react';
import type { Personnel, TimeLog, Bonus, Deduction } from '../types';

interface ReportingProps {
    personnelList: Personnel[];
}

interface IndividualReport {
    personnelId: string;
    adSoyad: string;
    workDays: number;
    totalHours: number;
    requiredHours: number;
    overtimeHours: number;
    undertimeHours: number;
    baseSalary: number;
    hourlyRate: number;
    proratedBaseSalary: number;
    overtimePay: number;
    undertimeDeduction: number;
    totalBonuses: number;
    totalDeductions: number;
    netSalary: number;
    bonusesInPeriod: Bonus[];
    deductionsInPeriod: Deduction[];
}

interface ReportData {
    isSinglePersonnel: boolean;
    startDate: string;
    endDate: string;
    items: IndividualReport[];
    grandTotalWorkDays: number;
    grandTotalHours: number;
    grandTotalNetSalary: number;
}

// Helper function to correctly calculate duration, including overnight shifts
const calculateDuration = (checkIn: string, checkOut: string): number => {
    if (!checkIn || !checkOut) return 0;
    try {
        const [inHours, inMinutes] = checkIn.split(':').map(Number);
        const [outHours, outMinutes] = checkOut.split(':').map(Number);
        
        let totalInMinutes = inHours * 60 + inMinutes;
        let totalOutMinutes = outHours * 60 + outMinutes;
        
        // Handle overnight shifts where checkout time is on the next day
        if (totalOutMinutes < totalInMinutes) {
            totalOutMinutes += 24 * 60; // Add 24 hours in minutes
        }
        
        const diffMinutes = totalOutMinutes - totalInMinutes;
        
        return diffMinutes > 0 ? diffMinutes / 60 : 0; // Return duration in hours
    } catch(e) {
        console.error("Error calculating duration:", e);
        return 0;
    }
};

const Reporting: React.FC<ReportingProps> = ({ personnelList }) => {
    const [filter, setFilter] = useState({
        personnelId: 'all',
        startDate: '',
        endDate: '',
    });
    const [report, setReport] = useState<ReportData | null>(null);

    const calculateReport = () => {
        if (!filter.startDate || !filter.endDate) {
            alert('Lütfen bir başlangıç ve bitiş tarihi seçin.');
            return;
        }

        const start = new Date(filter.startDate);
        const end = new Date(filter.endDate);
        if (start > end) {
            alert('Başlangıç tarihi bitiş tarihinden sonra olamaz.');
            return;
        }
        
        // Calculate number of days in range (Inclusive)
        const diffTime = Math.abs(end.getTime() - start.getTime());
        const daysInRange = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;

        const isSinglePersonnel = filter.personnelId !== 'all';
        const targetPersonnel = isSinglePersonnel
            ? personnelList.filter(p => p.id === filter.personnelId)
            : personnelList;

        if (targetPersonnel.length === 0) {
            alert('Rapor oluşturulacak personel bulunamadı.');
            setReport(null);
            return;
        }

        const items: IndividualReport[] = targetPersonnel.map(person => {
             // Filter logs for this person in range
             const logs = (person.timeLogs || []).filter(log => {
                const logDate = new Date(log.date);
                return logDate >= start && logDate <= end;
             });

             // Calculate hours
             const totalHours = logs.reduce((acc, log) => acc + calculateDuration(log.checkIn, log.checkOut), 0);
             const uniqueDays = new Set(logs.map(l => l.date));
             const workDays = uniqueDays.size;
             const requiredHours = workDays * 8; // Assuming 8-hour work day
             const overtimeHours = Math.max(0, totalHours - requiredHours);
             const undertimeHours = Math.max(0, requiredHours - totalHours);

             // Financials
             const baseSalary = person.baseSalary || 0;
             const hourlyRate = person.hourlyRate || 0;
             
             // Prorate base salary based on 30-day month standard or days in range
             // Here using 30-day basis for estimation logic
             const proratedBaseSalary = (baseSalary / 30) * daysInRange;

             const overtimePay = overtimeHours * hourlyRate;
             const undertimeDeduction = undertimeHours * hourlyRate;

             const bonusesInPeriod = (person.bonuses || []).filter(b => {
                 const d = new Date(b.date);
                 return d >= start && d <= end;
             });
             const totalBonuses = bonusesInPeriod.reduce((sum, b) => sum + b.amount, 0);

             const deductionsInPeriod = (person.deductions || []).filter(deduction => {
                 const deductionDate = new Date(deduction.date);
                 return deductionDate >= start && deductionDate <= end;
             });
             const totalDeductions = deductionsInPeriod.reduce((sum, d) => sum + d.amount, 0);

             const netSalary = proratedBaseSalary + overtimePay + totalBonuses - undertimeDeduction - totalDeductions;

             return {
                 personnelId: person.id,
                 adSoyad: person.adSoyad,
                 workDays,
                 totalHours,
                 requiredHours,
                 overtimeHours,
                 undertimeHours,
                 baseSalary,
                 hourlyRate,
                 proratedBaseSalary,
                 overtimePay,
                 undertimeDeduction,
                 totalBonuses,
                 totalDeductions,
                 netSalary,
                 bonusesInPeriod,
                 deductionsInPeriod
             };
        });

        const grandTotalWorkDays = items.reduce((sum, i) => sum + i.workDays, 0);
        const grandTotalHours = items.reduce((sum, i) => sum + i.totalHours, 0);
        const grandTotalNetSalary = items.reduce((sum, i) => sum + i.netSalary, 0);

        setReport({
            isSinglePersonnel,
            startDate: filter.startDate,
            endDate: filter.endDate,
            items,
            grandTotalWorkDays,
            grandTotalHours,
            grandTotalNetSalary
        });
    };

    const handleClear = () => {
        setFilter({
            personnelId: 'all',
            startDate: '',
            endDate: ''
        });
        setReport(null);
    };

    const handleExportCSV = () => {
        if (!report) return;

        let csvContent = "data:text/csv;charset=utf-8,";
        // Add BOM for Excel to read UTF-8 correctly
        csvContent += "\uFEFF";

        if (report.isSinglePersonnel) {
            const item = report.items[0];
            csvContent += `Rapor Türü: Detaylı Personel Raporu (${item.adSoyad})\n`;
            csvContent += `Tarih Aralığı: ${report.startDate} - ${report.endDate}\n\n`;
            
            csvContent += "Kalem,Değer\n";
            csvContent += `Çalışma Günü,${item.workDays}\n`;
            csvContent += `Toplam Saat,${item.totalHours.toFixed(2)}\n`;
            csvContent += `Gerekli Saat,${item.requiredHours.toFixed(2)}\n`;
            csvContent += `Fazla Mesai,${item.overtimeHours.toFixed(2)}\n`;
            csvContent += `Eksik Süre,${item.undertimeHours.toFixed(2)}\n`;
            csvContent += `Dönemlik Baz Maaş,${item.proratedBaseSalary.toFixed(2)}\n`;
            csvContent += `Saatlik Ücret,${item.hourlyRate.toFixed(2)}\n`;
            csvContent += `Fazla Mesai Ödemesi,${item.overtimePay.toFixed(2)}\n`;
            csvContent += `Eksik Süre Kesintisi,-${item.undertimeDeduction.toFixed(2)}\n`;
            csvContent += `Toplam Primler,${item.totalBonuses.toFixed(2)}\n`;
            csvContent += `Toplam Kesintiler,-${item.totalDeductions.toFixed(2)}\n`;
            csvContent += `TAHMİNİ NET MAAŞ,${item.netSalary.toFixed(2)}\n`;
        } else {
            csvContent += `Rapor Türü: Toplu Personel Maaş Listesi\n`;
            csvContent += `Tarih Aralığı: ${report.startDate} - ${report.endDate}\n\n`;
            
            csvContent += "Personel,Çalışma Günü,Toplam Saat,Fazla Mesai,Eksik Süre,Primler,Kesintiler,Net Maaş\n";
            report.items.forEach(item => {
                csvContent += `"${item.adSoyad}",${item.workDays},${item.totalHours.toFixed(2)},${item.overtimeHours.toFixed(2)},${item.undertimeHours.toFixed(2)},${item.totalBonuses.toFixed(2)},${item.totalDeductions.toFixed(2)},${item.netSalary.toFixed(2)}\n`;
            });
            csvContent += `GENEL TOPLAM,${report.grandTotalWorkDays},${report.grandTotalHours.toFixed(2)},-,-,-,-,${report.grandTotalNetSalary.toFixed(2)}\n`;
        }

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `rapor_${report.startDate}_${report.endDate}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const formatCurrency = (value?: number) => {
        return (value || 0).toLocaleString('tr-TR', { style: 'currency', currency: 'TRY' });
    };

    return (
        <div className="p-2 border bg-gray-200 shadow-inner">
            <h2 className="font-bold border-b pb-1 mb-2">GELİŞMİŞ PUANTAJ VE MAAŞ RAPORLAMA</h2>
            <div className="grid grid-cols-1 md:grid-cols-5 gap-2 items-end">
                <div>
                    <label className="block text-xs font-semibold">PERSONEL</label>
                    <select
                        value={filter.personnelId}
                        onChange={(e) => setFilter({ ...filter, personnelId: e.target.value })}
                        className="w-full mt-1 border border-gray-400 bg-white px-1 py-0.5 text-sm"
                    >
                        <option value="all">Tümü</option>
                        {personnelList.map(p => (
                            <option key={p.id} value={p.id}>{p.adSoyad}</option>
                        ))}
                    </select>
                </div>
                <div>
                    <label className="block text-xs font-semibold">BAŞLANGIÇ TARİHİ</label>
                    <input
                        type="date"
                        value={filter.startDate}
                        onChange={(e) => setFilter({ ...filter, startDate: e.target.value })}
                        className="w-full mt-1 border border-gray-400 px-1 py-0.5 bg-white text-sm"
                    />
                </div>
                <div>
                    <label className="block text-xs font-semibold">BİTİŞ TARİHİ</label>
                    <input
                        type="date"
                        value={filter.endDate}
                        onChange={(e) => setFilter({ ...filter, endDate: e.target.value })}
                        className="w-full mt-1 border border-gray-400 px-1 py-0.5 bg-white text-sm"
                    />
                </div>
                <div className="md:col-span-2 flex gap-2">
                     <button
                        onClick={calculateReport}
                        className="flex-1 px-4 py-2 bg-yellow-300 border border-yellow-500 rounded shadow-sm hover:bg-yellow-400 font-semibold text-xs"
                     >
                        RAPOR HAZIRLA
                    </button>
                     <button
                        onClick={handleClear}
                        className="px-4 py-2 bg-gray-300 border border-gray-500 rounded shadow-sm hover:bg-gray-400 font-semibold text-xs"
                     >
                        TEMİZLE
                    </button>
                </div>
            </div>
            {report && (
                <div className="mt-4 border-t pt-2 space-y-2">
                    <div className="flex justify-between items-center">
                         <h3 className="font-bold">Rapor Sonuçları ({report.isSinglePersonnel ? report.items[0].adSoyad : 'Tüm Personel'})</h3>
                         <button 
                            onClick={handleExportCSV}
                            className="px-3 py-1 bg-green-600 text-white text-xs rounded shadow hover:bg-green-700 flex items-center gap-1"
                         >
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
                            </svg>
                            CSV OLARAK DIŞA AKTAR
                         </button>
                    </div>
                    
                    {report.isSinglePersonnel ? (
                        // SINGLE PERSONNEL VIEW
                        <div className="p-2 bg-white border">
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-x-4 text-sm mb-2 border-b pb-2">
                                <div><strong>Çalışma Günü:</strong> {report.items[0].workDays}</div>
                                <div><strong>Gerekli Saat:</strong> {report.items[0].requiredHours.toFixed(2)}</div>
                                <div><strong>Çalışılan Saat:</strong> {report.items[0].totalHours.toFixed(2)}</div>
                                <div className="flex space-x-2">
                                    <span><strong>Fazla Mesai:</strong> <span className="text-green-600 font-semibold">{report.items[0].overtimeHours.toFixed(2)} sa</span></span>
                                    <span><strong>Eksik Süre:</strong> <span className="text-red-600 font-semibold">{report.items[0].undertimeHours.toFixed(2)} sa</span></span>
                                </div>
                            </div>
                            
                            <h4 className="font-semibold text-sm mb-1 text-blue-800">Maaş Dökümü</h4>
                             <div className="grid grid-cols-2 gap-x-4 text-sm">
                                <div><strong>Dönemlik Ana Maaş:</strong> {formatCurrency(report.items[0].proratedBaseSalary)}</div>
                                <div><strong>Fazla Mesai Kazancı:</strong> <span className="text-green-600 font-semibold">{formatCurrency(report.items[0].overtimePay)}</span></div>
                                <div><strong>Toplam Primler:</strong> {formatCurrency(report.items[0].totalBonuses)}</div>
                                <div><strong>Eksik Süre Kesintisi:</strong> <span className="text-red-600 font-semibold">{formatCurrency(report.items[0].undertimeDeduction)}</span></div>
                                <div><strong>Toplam Kesintiler:</strong> {formatCurrency(report.items[0].totalDeductions)}</div>
                             </div>
                             <div className="text-right mt-2 font-bold text-lg border-t pt-1 text-blue-900 bg-blue-50 p-1">
                                TAHMİNİ NET MAAŞ: {formatCurrency(report.items[0].netSalary)}
                             </div>
                        </div>
                    ) : (
                        // ALL PERSONNEL VIEW (TABLE)
                        <div className="overflow-x-auto">
                             <table className="w-full text-sm text-left border-collapse border border-gray-400">
                                <thead className="bg-gray-300 text-gray-800 font-bold">
                                    <tr>
                                        <th className="border border-gray-400 px-2 py-1">Adı Soyadı</th>
                                        <th className="border border-gray-400 px-2 py-1 text-center">Gün</th>
                                        <th className="border border-gray-400 px-2 py-1 text-center">Saat</th>
                                        <th className="border border-gray-400 px-2 py-1 text-right">Fazla M.</th>
                                        <th className="border border-gray-400 px-2 py-1 text-right">Eksik S.</th>
                                        <th className="border border-gray-400 px-2 py-1 text-right">Net Maaş</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white">
                                    {report.items.map((item) => (
                                        <tr key={item.personnelId} className="hover:bg-blue-50">
                                            <td className="border border-gray-400 px-2 py-1">{item.adSoyad}</td>
                                            <td className="border border-gray-400 px-2 py-1 text-center">{item.workDays}</td>
                                            <td className="border border-gray-400 px-2 py-1 text-center">{item.totalHours.toFixed(2)}</td>
                                            <td className="border border-gray-400 px-2 py-1 text-right text-green-600 font-semibold">
                                                {item.overtimeHours > 0 ? `${item.overtimeHours.toFixed(2)}` : '-'}
                                            </td>
                                            <td className="border border-gray-400 px-2 py-1 text-right text-red-600 font-semibold">
                                                {item.undertimeHours > 0 ? `${item.undertimeHours.toFixed(2)}` : '-'}
                                            </td>
                                            <td className="border border-gray-400 px-2 py-1 text-right font-bold text-blue-900">
                                                {formatCurrency(item.netSalary)}
                                            </td>
                                        </tr>
                                    ))}
                                    <tr className="bg-gray-100 font-bold">
                                        <td className="border border-gray-400 px-2 py-1 text-right">GENEL TOPLAM</td>
                                        <td className="border border-gray-400 px-2 py-1 text-center">{report.grandTotalWorkDays}</td>
                                        <td className="border border-gray-400 px-2 py-1 text-center">{report.grandTotalHours.toFixed(2)}</td>
                                        <td className="border border-gray-400 px-2 py-1" colSpan={2}></td>
                                        <td className="border border-gray-400 px-2 py-1 text-right text-blue-900">{formatCurrency(report.grandTotalNetSalary)}</td>
                                    </tr>
                                </tbody>
                             </table>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default Reporting;
