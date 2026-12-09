import React, { useRef } from 'react';
import {
  Download,
  Upload,
  RotateCcw,
  Trash2,
  Volume2,
  VolumeX,
  X,
  Sliders,
  Database,
  CheckCircle2,
} from 'lucide-react';
import { useWorkout } from '../context/WorkoutContext';

interface BackupModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const BackupModal: React.FC<BackupModalProps> = ({ isOpen, onClose }) => {
  const {
    settings,
    workouts,
    exercises,
    setWeightUnit,
    setSoundEnabled,
    setDefaultRestSeconds,
    resetToSampleData,
    clearAllData,
    importBackup,
  } = useWorkout();

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  // Export JSON backup
  const handleExportData = () => {
    const data = {
      version: 1,
      exportDate: new Date().toISOString(),
      workouts,
      exercises,
      settings,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vigorlog_backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Import JSON backup
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (parsed && Array.isArray(parsed.workouts)) {
          importBackup(parsed);
          alert('¡Copia de seguridad restaurada exitosamente!');
          onClose();
        } else {
          alert('El archivo no tiene el formato válido de VigorLog.');
        }
      } catch {
        alert('Error al leer el archivo JSON.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm animate-in fade-in">
      <div className="w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-2 text-white font-bold text-lg">
            <Sliders className="h-5 w-5 text-amber-400" />
            <span>Ajustes y Datos</span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 space-y-6 max-h-[70vh] overflow-y-auto pr-1">
          {/* Preferences Section */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Preferencias Generales
            </h4>

            {/* Units */}
            <div className="flex items-center justify-between p-3 rounded-xl border border-slate-800 bg-slate-950/60">
              <div>
                <div className="text-sm font-semibold text-white">Unidad de Peso</div>
                <div className="text-xs text-slate-400">Kilogramos o Libras</div>
              </div>
              <div className="flex items-center rounded-lg border border-slate-800 bg-slate-900 p-1">
                <button
                  onClick={() => setWeightUnit('kg')}
                  className={`px-3 py-1 rounded text-xs font-bold transition-colors ${
                    settings.weightUnit === 'kg'
                      ? 'bg-amber-500 text-slate-950 shadow-sm'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  KG
                </button>
                <button
                  onClick={() => setWeightUnit('lb')}
                  className={`px-3 py-1 rounded text-xs font-bold transition-colors ${
                    settings.weightUnit === 'lb'
                      ? 'bg-amber-500 text-slate-950 shadow-sm'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  LB
                </button>
              </div>
            </div>

            {/* Sound effects */}
            <div className="flex items-center justify-between p-3 rounded-xl border border-slate-800 bg-slate-950/60">
              <div>
                <div className="text-sm font-semibold text-white">Sonidos del Temporizador & PR</div>
                <div className="text-xs text-slate-400">Pitidos de descanso y fanfarria de récord</div>
              </div>
              <button
                onClick={() => setSoundEnabled(!settings.soundEnabled)}
                className={`p-2 rounded-lg border transition-colors ${
                  settings.soundEnabled
                    ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-400'
                    : 'border-slate-800 bg-slate-800 text-slate-500'
                }`}
              >
                {settings.soundEnabled ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
              </button>
            </div>

            {/* Default Rest Time */}
            <div className="flex items-center justify-between p-3 rounded-xl border border-slate-800 bg-slate-950/60">
              <div>
                <div className="text-sm font-semibold text-white">Descanso por Defecto</div>
                <div className="text-xs text-slate-400">Tiempo al completar una serie</div>
              </div>
              <select
                value={settings.defaultRestSeconds}
                onChange={(e) => setDefaultRestSeconds(parseInt(e.target.value, 10))}
                className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white focus:outline-none"
              >
                <option value="45">45 seg</option>
                <option value="60">60 seg (1 min)</option>
                <option value="90">90 seg (1.5 min)</option>
                <option value="120">120 seg (2 min)</option>
                <option value="180">180 seg (3 min)</option>
              </select>
            </div>
          </div>

          {/* Data Backup & Restore */}
          <div className="space-y-3 pt-3 border-t border-slate-800">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Database className="h-3.5 w-3.5 text-amber-400" />
              <span>Respaldo y Datos Locales</span>
            </h4>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={handleExportData}
                className="flex items-center justify-center gap-2 p-3 rounded-xl border border-slate-800 bg-slate-950/60 text-xs font-semibold text-white hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <Download className="h-4 w-4 text-amber-400" />
                <span>Exportar JSON</span>
              </button>

              <button
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center justify-center gap-2 p-3 rounded-xl border border-slate-800 bg-slate-950/60 text-xs font-semibold text-white hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <Upload className="h-4 w-4 text-emerald-400" />
                <span>Importar JSON</span>
              </button>
            </div>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".json"
              className="hidden"
            />

            {/* Reset options */}
            <div className="pt-2 flex flex-col gap-2 text-xs">
              <button
                onClick={() => {
                  if (
                    window.confirm(
                      '¿Deseas restablecer los entrenamientos a los 4 semanas de datos de muestra para pruebas?'
                    )
                  ) {
                    resetToSampleData();
                    alert('Datos de muestra restablecidos.');
                    onClose();
                  }
                }}
                className="flex items-center justify-center gap-2 p-2.5 rounded-xl border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5 text-amber-400" />
                <span>Cargar Datos de Muestra (4 Semanas)</span>
              </button>

              <button
                onClick={() => {
                  if (
                    window.confirm(
                      '¿Estás seguro de que deseas eliminar TODOS los entrenamientos guardados?'
                    )
                  ) {
                    clearAllData();
                    alert('Historial borrado.');
                    onClose();
                  }
                }}
                className="flex items-center justify-center gap-2 p-2.5 rounded-xl border border-red-950/40 text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Borrar Todo el Historial</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
