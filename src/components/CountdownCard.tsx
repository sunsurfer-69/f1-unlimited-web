import { useEffect, useState } from 'react';
import { Calendar, MapPin, Timer } from 'lucide-react';

interface Race {
  id: string;
  round_number: number;
  division: string;
  grand_prix: string;
  circuit: string;
  race_date: string;
}

export default function CountdownCard({ division, race }: { division: string; race: Race | null }) {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    if (!race) return;

    const calculate = () => {
      const diff = new Date(race.race_date).getTime() - Date.now();
      if (diff <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        return;
      }
      setTimeLeft({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / 1000 / 60) % 60),
        seconds: Math.floor((diff / 1000) % 60),
      });
    };

    calculate();
    const timer = setInterval(calculate, 1000);
    return () => clearInterval(timer);
  }, [race]);

  const isDiv1 = division === 'División 1';

  return (
    <div className="relative overflow-hidden rounded-xl border border-[#232836] bg-[#151821] p-6 shadow-xl">
      <div
        className={`absolute top-0 left-0 h-1.5 w-full ${
          isDiv1 ? 'bg-[#E10600]' : 'bg-[#9B00E8]'
        }`}
      />
      <div className="flex items-center justify-between mb-3">
        <span
          className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 font-display text-xs font-bold uppercase tracking-wider ${
            isDiv1 ? 'bg-[#E10600]/20 text-[#E10600]' : 'bg-[#9B00E8]/20 text-[#9B00E8]'
          }`}
        >
          <Timer className="h-3.5 w-3.5" />
          Próximo GP · {division}
        </span>
        {race && (
          <span className="font-display text-xs font-bold uppercase text-gray-400">
            Ronda {race.round_number}
          </span>
        )}
      </div>

      {race ? (
        <>
          <h3 className="font-display text-2xl font-black uppercase tracking-tight text-white">
            {race.grand_prix}
          </h3>
          <div className="mt-1 flex flex-wrap items-center gap-4 text-xs text-gray-400">
            <span className="flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-[#E10600]" />
              {race.circuit}
            </span>
            <span className="flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5 text-[#E10600]" />
              {new Date(race.race_date).toLocaleString('es-ES', {
                day: '2-digit',
                month: 'short',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </span>
          </div>

          {/* Contador */}
          <div className="mt-5 grid grid-cols-4 gap-2 text-center">
            {[
              { label: 'DÍAS', value: timeLeft.days },
              { label: 'HRS', value: timeLeft.hours },
              { label: 'MIN', value: timeLeft.minutes },
              { label: 'SEG', value: timeLeft.seconds },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-lg border border-[#232836] bg-[#0B0D12] py-2.5"
              >
                <div className="font-display text-2xl sm:text-3xl font-black text-white">
                  {String(item.value).padStart(2, '0')}
                </div>
                <div className="text-[10px] font-bold tracking-widest text-gray-500">
                  {item.label}
                </div>
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="py-10 text-center text-sm text-gray-400">
          No hay carreras programadas próximamente en {division}.
        </div>
      )}
    </div>
  );
}