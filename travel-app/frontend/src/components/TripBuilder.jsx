import { useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Calendar, MapPin, CreditCard, ChevronRight, X, ShieldCheck, Plane, Users, Wallet } from 'lucide-react';

export default function TripBuilder({ itineraryData }) {
  const [paymentOpen, setPaymentOpen] = useState(false);

  if (!itineraryData) return null;

  const subtotal = itineraryData.subtotal || itineraryData.itinerary.reduce((sum, day) => sum + day.cost, 0);
  const platformFee = itineraryData.platform_fee || Math.round(subtotal * 0.1);
  const total = itineraryData.total || subtotal + platformFee;
  const chartData = itineraryData.itinerary.map((day) => ({
    name: `Day ${day.day}`,
    cost: day.cost,
  }));

  return (
    <div className="grid grid-cols-1 gap-8 animate-slide-up lg:grid-cols-3">
      <div className="max-h-[700px] space-y-6 overflow-y-auto pr-4 lg:col-span-1">
        <h2 className="flex items-center space-x-2 text-3xl font-black dark:text-white">
          <Calendar className="text-primary-500" />
          <span>Itinerary</span>
        </h2>

        {itineraryData.itinerary.map((day, idx) => (
          <div key={idx} className="glass group relative rounded-2xl p-6 transition-all hover:border-primary-500/50">
            <div className="absolute -left-2 top-1/2 h-4 w-4 -translate-y-1/2 scale-0 rounded-full bg-primary-500 shadow-lg shadow-primary-500/50 transition-transform group-hover:scale-100" />
            <div className="mb-1 font-bold text-primary-500">Day {day.day}</div>
            <h4 className="mb-1 text-lg font-bold">{day.activity}</h4>
            <p className="mb-2 text-sm text-slate-500 dark:text-slate-400">{day.hotel}</p>
            <div className="mt-4 flex items-center justify-between">
              <span className="rounded bg-primary-500/10 px-2 py-1 text-xs font-bold text-primary-500">
                Rs {day.cost.toLocaleString()}
              </span>
              <ChevronRight className="h-4 w-4 text-slate-300 transition-transform group-hover:translate-x-1" />
            </div>
          </div>
        ))}
      </div>

      <div className="space-y-8 lg:col-span-2">
        {itineraryData.flight && (
          <div className="glass rounded-3xl p-6">
            <div className="mb-4 flex items-center gap-3 text-primary-500">
              <Plane className="h-6 w-6" />
              <h3 className="text-xl font-black dark:text-white">Travel Timing</h3>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              <div className="rounded-2xl bg-white/60 p-4 dark:bg-white/5">
                <div className="text-xs font-bold uppercase tracking-widest text-slate-500">Catch Flight</div>
                <div className="mt-1 text-2xl font-black">{itineraryData.flight.depart}</div>
              </div>
              <div className="rounded-2xl bg-white/60 p-4 dark:bg-white/5">
                <div className="text-xs font-bold uppercase tracking-widest text-slate-500">Reach Airport By</div>
                <div className="mt-1 text-2xl font-black text-emerald-600 dark:text-emerald-300">{itineraryData.flight.airportArrival}</div>
              </div>
              <div className="rounded-2xl bg-white/60 p-4 dark:bg-white/5">
                <div className="text-xs font-bold uppercase tracking-widest text-slate-500">Arrival</div>
                <div className="mt-1 text-2xl font-black">{itineraryData.flight.arrive}</div>
              </div>
            </div>
            <p className="mt-4 text-sm font-bold text-slate-500">{itineraryData.flight.note}</p>
            {itineraryData.tripDetails && (
              <div className="mt-5 flex flex-wrap gap-3 text-sm font-bold">
                <span className="inline-flex items-center gap-2 rounded-full bg-primary-500/10 px-4 py-2 text-primary-600 dark:text-primary-300">
                  <Calendar className="h-4 w-4" />
                  {itineraryData.tripDetails.days} days
                </span>
                <span className="inline-flex items-center gap-2 rounded-full bg-primary-500/10 px-4 py-2 text-primary-600 dark:text-primary-300">
                  <Users className="h-4 w-4" />
                  {itineraryData.tripDetails.travelers} travelers
                </span>
                <span className="inline-flex items-center gap-2 rounded-full bg-primary-500/10 px-4 py-2 text-primary-600 dark:text-primary-300">
                  <Wallet className="h-4 w-4" />
                  {itineraryData.tripDetails.budget}
                </span>
              </div>
            )}
          </div>
        )}

        <div className="relative h-[400px] overflow-hidden rounded-3xl border border-white/10 shadow-2xl">
          <MapContainer center={[20.5937, 78.9629]} zoom={5} style={{ height: '100%', width: '100%' }}>
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            <Marker position={[27.1767, 78.0081]}>
              <Popup>Destination: {itineraryData.destination}</Popup>
            </Marker>
          </MapContainer>
          <div className="glass absolute bottom-6 left-6 z-[1000] rounded-2xl px-6 py-4">
            <div className="flex items-center space-x-3">
              <MapPin className="text-primary-500" />
              <div>
                <div className="text-xs text-slate-500">Current Destination</div>
                <div className="text-lg font-bold">{itineraryData.destination}</div>
              </div>
            </div>
          </div>
        </div>

        <div className="glass rounded-3xl p-8">
          <div className="mb-8 flex items-center justify-between">
            <h3 className="text-xl font-bold">Cost Breakdown</h3>
            <div className="text-right">
              <div className="text-xs uppercase tracking-widest text-slate-500">Total Estimate</div>
              <div className="text-3xl font-black text-primary-500">Rs {total.toLocaleString()}</div>
            </div>
          </div>

          <div className="h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <XAxis dataKey="name" hide />
                <Tooltip
                  cursor={{ fill: 'transparent' }}
                  contentStyle={{ borderRadius: '15px', border: 'none', boxShadow: '0 10px 25px rgba(0,0,0,0.1)' }}
                />
                <Bar dataKey="cost" radius={[10, 10, 10, 10]}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#0ea5e9' : '#0284c7'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-8 space-y-3 border-t border-white/10 pt-8">
            <div className="flex justify-between text-sm font-bold text-slate-500">
              <span>Trip subtotal</span>
              <span>Rs {subtotal.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-sm font-bold text-emerald-600 dark:text-emerald-300">
              <span>Atlas profit fee (10%)</span>
              <span>Rs {platformFee.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-lg font-black">
              <span>Total payable</span>
              <span>Rs {total.toLocaleString()}</span>
            </div>
            <button
              onClick={() => setPaymentOpen(true)}
              className="mt-4 flex w-full items-center justify-center space-x-3 rounded-2xl bg-primary-500 px-8 py-4 font-bold text-white shadow-xl shadow-primary-500/20 transition-all hover:bg-primary-600"
            >
              <CreditCard className="h-5 w-5" />
              <span>Pay Now</span>
            </button>
          </div>
        </div>
      </div>

      {paymentOpen && (
        <div className="fixed inset-0 z-[1200] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-md" onClick={() => setPaymentOpen(false)} />
          <div className="relative w-full max-w-md rounded-3xl bg-white p-8 shadow-2xl dark:bg-slate-900">
            <button
              onClick={() => setPaymentOpen(false)}
              className="absolute right-5 top-5 rounded-full p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="space-y-6">
              <div className="flex items-center gap-3 text-primary-500">
                <ShieldCheck className="h-7 w-7" />
                <span className="text-sm font-black uppercase tracking-widest">Secure Payment</span>
              </div>
              <div>
                <h3 className="text-2xl font-black dark:text-white">Complete your booking</h3>
                <p className="mt-2 text-sm font-medium text-slate-500">
                  Pay Rs {total.toLocaleString()} including the 10% Atlas profit fee.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <button className="rounded-2xl border border-primary-500 bg-primary-500 px-4 py-3 font-bold text-white">UPI</button>
                <button className="rounded-2xl border border-slate-200 px-4 py-3 font-bold text-slate-600 dark:border-white/10 dark:text-slate-200">Card</button>
              </div>
              <input
                placeholder="UPI ID or card number"
                className="w-full rounded-2xl bg-slate-50 px-5 py-4 font-bold outline-none transition-all focus:ring-2 focus:ring-primary-500 dark:bg-slate-800"
              />
              <button
                onClick={() => setPaymentOpen(false)}
                className="w-full rounded-2xl bg-slate-950 px-6 py-4 font-black text-white transition-all hover:bg-slate-800 dark:bg-white dark:text-slate-950"
              >
                Confirm Payment
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
