import React, { useRef, useState } from 'react';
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
  Cloud,
  CloudUpload,
  LogIn,
  LogOut,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useWorkout } from '../context/WorkoutContext';
import { PWAInstallButton } from './PWAInstallButton';

interface BackupModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const BackupModal: React.FC<BackupModalProps> = ({ isOpen, onClose }) => {
  const { user, authLoading, authError, signInWithGoogle, signOutUser } = useAuth();
  const {
    settings,
    workouts,
    exercises,
    creatineLogs,
    syncStatus,
    localPendingMigrationCount,
    migrateLocalWorkoutsToCloud,
    setWeightUnit,
    setSoundEnabled,
    setDefaultRestSeconds,
    setDailyCreatineGrams,
    resetToSampleData,
    clearAllData,
    importBackup,
  } = useWorkout();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [confirmAction, setConfirmAction] = useState<'sample' | 'clear' | null>(null);
  const [busy, setBusy] = useState(false);

  if (!isOpen) return null;

  const handleExportData = () => {
    const data = {
      version: 2,
      exportDate: new Date().toISOString(),
      workouts,
      exercises,
      creatineLogs,
      settings,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vigorlog_backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setFeedback({ type: 'success', text: 'Copia de seguridad descargada.' });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (parsed && Array.isArray(parsed.workouts)) {
          setBusy(true);
          await importBackup(parsed);
          setFeedback({
            type: 'success',
            text: user
              ? 'Respaldo importado y sincronizado en la nube.'
              : 'Respaldo restaurado localmente.',
          });
        } else {
          setFeedback({ type: 'error', text: 'El archivo no tiene un formato válido de VigorLog.' });
        }
      } catch {
        setFeedback({ type: 'error', text: 'No se pudo leer el archivo JSON.' });
      } finally {
        setBusy(false);
        e.target.value = '';
      }
    };
    reader.readAsText(file);
  };

  const handleMigrateLocal = async () => {
    setBusy(true);
    const count = await migrateLocalWorkoutsToCloud();
    setBusy(false);
    if (count > 0) {
      setFeedback({
        type: 'success',
        text: `${count} entrenamiento(s) local(es) subidos a tu cuenta.`,
      });
    }
  };

  const handleConfirmReset = async () => {
    setBusy(true);
    await resetToSampleData();
    setBusy(false);
    setConfirmAction(null);
    setFeedback({ type: 'success', text: 'Datos de muestra cargados correctamente.' });
  };

  const handleConfirmClear = async () => {
    setBusy(true);
    await clearAllData();
    setBusy(false);
    setConfirmAction(null);
    setFeedback({ type: 'success', text: 'Historial eliminado.' });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm animate-in fade-in">
      <div className="w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-2 text-white font-bold text-lg">
            <Sliders className="h-5 w-5 text-teal-400" />
            <span>Cuenta, Sincronización y Ajustes</span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer"
            aria-label="Cerrar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 space-y-6 max-h-[72vh] overflow-y-auto pr-1">
          {feedback && (
            <div
              className={`flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-medium ${
                feedback.type === 'success'
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                  : 'border-red-500/40 bg-red-500/10 text-red-300'
              }`}
            >
              {feedback.type === 'success' ? (
                <CheckCircle2 className="h-4 w-4 shrink-0" />
              ) : (
                <AlertCircle className="h-4 w-4 shrink-0" />
              )}
              <span>{feedback.text}</span>
            </div>
          )}

          {/* Cloud Account Section */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Cloud className="h-3.5 w-3.5 text-teal-400" />
              <span>Sincronización en la Nube</span>
            </h4>

            {user ? (
              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    {user.photoURL ? (
                      <img
                        src={user.photoURL}
                        alt={user.displayName || 'Perfil'}
                        referrerPolicy="no-referrer"
                        className="h-10 w-10 rounded-full object-cover shrink-0"
                      />
                    ) : (
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-teal-500 text-sm font-bold text-slate-950">
                        {(user.displayName || user.email || 'U').charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-white truncate">
                        {user.displayName || 'Cuenta conectada'}
                      </div>
                      <div className="text-xs text-slate-400 truncate">{user.email}</div>
                    </div>
                  </div>
                  <button
                    onClick={() => void signOutUser()}
                    disabled={authLoading}
                    className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-700 transition-colors shrink-0 cursor-pointer"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Salir</span>
                  </button>
                </div>

                <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-800/80">
                  <span className="text-slate-400">Estado de nube</span>
                  <span
                    className={`font-semibold ${
                      syncStatus === 'synced'
                        ? 'text-emerald-400'
                        : syncStatus === 'syncing'
                          ? 'text-teal-400'
                          : 'text-red-400'
                    }`}
                  >
                    {syncStatus === 'synced'
                      ? 'Sincronizado automáticamente'
                      : syncStatus === 'syncing'
                        ? 'Sincronizando...'
                        : 'Error de conexión'}
                  </span>
                </div>

                {localPendingMigrationCount > 0 && (
                  <button
                    onClick={() => void handleMigrateLocal()}
                    disabled={busy}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-500/15 border border-teal-500/40 px-3.5 py-2 text-xs font-bold text-teal-300 hover:bg-teal-500/25 transition-colors cursor-pointer"
                  >
                    <CloudUpload className="h-4 w-4" />
                    <span>
                      Subir {localPendingMigrationCount} sesión(es) guardada(s) en este dispositivo
                    </span>
                  </button>
                )}
              </div>
            ) : (
              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 space-y-3">
                <p className="text-xs text-slate-300 leading-relaxed">
                  Inicia sesión con Google para guardar tus entrenamientos en la nube y mantener tu progreso sincronizado entre tu celular y computadora.
                </p>
                {authError && (
                  <p className="text-xs text-red-400">{authError}</p>
                )}
                <button
                  onClick={() => void signInWithGoogle()}
                  disabled={authLoading}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-slate-200 transition-colors cursor-pointer disabled:opacity-60"
                >
                  <LogIn className="h-4 w-4" />
                  <span>{authLoading ? 'Conectando...' : 'Iniciar sesión con Google'}</span>
                </button>
              </div>
            )}

            <PWAInstallButton variant="card" />
          </div>

          {/* Preferences Section */}
          <div className="space-y-3 pt-3 border-t border-slate-800">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Preferencias Generales
            </h4>

            <div className="flex items-center justify-between p-3 rounded-xl border border-slate-800 bg-slate-950/60">
              <div>
                <div className="text-sm font-semibold text-white">Unidad de Peso</div>
                <div className="text-xs text-slate-400">Kilogramos o Libras</div>
              </div>
              <div className="flex items-center rounded-lg border border-slate-800 bg-slate-900 p-1">
                <button
                  onClick={() => setWeightUnit('kg')}
                  className={`px-3 py-1 rounded text-xs font-bold transition-colors cursor-pointer ${
                    settings.weightUnit === 'kg'
                      ? 'bg-teal-500 text-slate-950 shadow-sm'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  KG
                </button>
                <button
                  onClick={() => setWeightUnit('lb')}
                  className={`px-3 py-1 rounded text-xs font-bold transition-colors cursor-pointer ${
                    settings.weightUnit === 'lb'
                      ? 'bg-teal-500 text-slate-950 shadow-sm'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  LB
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl border border-slate-800 bg-slate-950/60">
              <div>
                <div className="text-sm font-semibold text-white">Sonidos del Temporizador y PR</div>
                <div className="text-xs text-slate-400">Alertas de descanso y celebración de récord</div>
              </div>
              <button
                onClick={() => setSoundEnabled(!settings.soundEnabled)}
                className={`p-2 rounded-lg border transition-colors cursor-pointer ${
                  settings.soundEnabled
                    ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-400'
                    : 'border-slate-800 bg-slate-800 text-slate-500'
                }`}
              >
                {settings.soundEnabled ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
              </button>
            </div>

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

            <div className="flex items-center justify-between p-3 rounded-xl border border-slate-800 bg-slate-950/60">
              <div>
                <div className="text-sm font-semibold text-white">Porción diaria de Creatina</div>
                <div className="text-xs text-slate-400">Dosis predeterminada al registrar toma</div>
              </div>
              <select
                value={settings.dailyCreatineGrams || 5}
                onChange={(e) => setDailyCreatineGrams(parseFloat(e.target.value))}
                className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white focus:outline-none"
              >
                <option value="3">3 g</option>
                <option value="5">5 g (estándar)</option>
                <option value="7.5">7.5 g</option>
                <option value="10">10 g</option>
              </select>
            </div>
          </div>

          {/* Data Backup & Restore */}
          <div className="space-y-3 pt-3 border-t border-slate-800">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Database className="h-3.5 w-3.5 text-teal-400" />
              <span>Respaldo Manual y Datos</span>
            </h4>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={handleExportData}
                className="flex items-center justify-center gap-2 p-3 rounded-xl border border-slate-800 bg-slate-950/60 text-xs font-semibold text-white hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <Download className="h-4 w-4 text-teal-400" />
                <span>Exportar JSON</span>
              </button>

              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={busy}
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

            <div className="pt-2 flex flex-col gap-2 text-xs">
              {confirmAction === 'sample' ? (
                <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl border border-teal-500/40 bg-teal-500/10">
                  <span className="text-teal-200 font-medium">¿Cargar sesiones de ejemplo?</span>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setConfirmAction(null)}
                      className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 hover:text-white cursor-pointer"
                    >
                      Cancelar
                    </button>
                    <button
                      onClick={() => void handleConfirmReset()}
                      disabled={busy}
                      className="px-2.5 py-1 rounded-lg bg-teal-500 text-slate-950 font-bold hover:bg-teal-400 cursor-pointer"
                    >
                      Confirmar
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => setConfirmAction('sample')}
                  className="flex items-center justify-center gap-2 p-2.5 rounded-xl border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5 text-teal-400" />
                  <span>Cargar Datos de Muestra</span>
                </button>
              )}

              {confirmAction === 'clear' ? (
                <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl border border-red-500/40 bg-red-500/10">
                  <span className="text-red-200 font-medium">¿Eliminar todo tu historial?</span>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setConfirmAction(null)}
                      className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 hover:text-white cursor-pointer"
                    >
                      Cancelar
                    </button>
                    <button
                      onClick={() => void handleConfirmClear()}
                      disabled={busy}
                      className="px-2.5 py-1 rounded-lg bg-red-600 text-white font-bold hover:bg-red-500 cursor-pointer"
                    >
                      Eliminar
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => setConfirmAction('clear')}
                  className="flex items-center justify-center gap-2 p-2.5 rounded-xl border border-red-950/40 text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Borrar Todo el Historial</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
