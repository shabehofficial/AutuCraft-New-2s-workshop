import React, { useState } from 'react';
import { useDMS } from '../../context/DMSContext';
import { RateItem, VehicleCategory } from '../../types';
import { Tag, Search, Filter, ShieldAlert, Edit, Plus, CheckCircle2, Shield } from 'lucide-react';

export const RateCardManager: React.FC = () => {
  const { rateList, updateRateItem, currentUser } = useDMS();
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [editingItem, setEditingItem] = useState<RateItem | null>(null);

  // Form State for editing rate
  const [editActualTier1, setEditActualTier1] = useState(0);
  const [editLeastTier1, setEditLeastTier1] = useState(0);
  const [editActualTier2, setEditActualTier2] = useState(0);
  const [editLeastTier2, setEditLeastTier2] = useState(0);
  const [editActualTier3, setEditActualTier3] = useState(0);
  const [editLeastTier3, setEditLeastTier3] = useState(0);

  const categories = [
    'all',
    'Periodic Maintenance',
    'General Repair (Engine)',
    'Brake System Repair',
    'Drivetrain System Repair',
    'Suspension System Repair',
    'Steering System Repair',
    'Electrical & AC Repair',
    'Body, Denting, Paint & Detailing',
  ];

  const filteredRates = rateList.filter((item) => {
    if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;
    if (search) {
      const q = search.toLowerCase();
      const match =
        item.displayName.toLowerCase().includes(q) ||
        item.originalName.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      if (!match) return false;
    }
    return true;
  });

  const handleStartEdit = (item: RateItem) => {
    setEditingItem(item);
    setEditActualTier1(item.rates.cars_sedans.actual);
    setEditLeastTier1(item.rates.cars_sedans.least);
    setEditActualTier2(item.rates.suvs.actual);
    setEditLeastTier2(item.rates.suvs.least);
    setEditActualTier3(item.rates.heavy_luxury.actual);
    setEditLeastTier3(item.rates.heavy_luxury.least);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;

    updateRateItem(editingItem.id, {
      rates: {
        cars_sedans: { actual: editActualTier1, least: editLeastTier1 },
        suvs: { actual: editActualTier2, least: editLeastTier2 },
        heavy_luxury: { actual: editActualTier3, least: editLeastTier3 },
      },
    });

    setEditingItem(null);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 bg-red-100 text-red-700 rounded-full text-xs font-bold uppercase">
              Authoritative DMS Master Rate Card
            </span>
            <span className="text-xs text-gray-500 font-semibold">AutoCraft Gujranwala Standard</span>
          </div>
          <h1 className="text-xl font-black text-gray-900 mt-1">
            Master Rate Card Management (Actual & Least Rates)
          </h1>
          <p className="text-xs text-gray-500">
            Standardized labour & service rates across all workshop categories and 3 vehicle tiers with automated least-rate approval guards.
          </p>
        </div>
      </div>

      {/* Least Rate Policy Alert */}
      <div className="p-4 bg-red-50/60 border border-red-200 rounded-2xl flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
        <div className="text-xs text-red-950 space-y-1">
          <h3 className="font-bold">AutoCraft Least Rate Policy Enforcement Rule</h3>
          <p className="text-[11px] text-red-900 leading-relaxed">
            The <strong>Actual Rate</strong> is charged to customers by default. The <strong>Least Rate</strong> represents the lowest allowable threshold.
            If a receptionist quotes any rate below the least rate, the system will flag the service and require <strong>Owner / Super Admin</strong> authorization.
          </p>
        </div>
      </div>

      {/* Controls & Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 flex-1">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search service name, original code, or category..."
              className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-red-500"
            />
          </div>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-semibold text-gray-800"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat === 'all' ? 'All 8 Categories' : cat}
              </option>
            ))}
          </select>
        </div>

        <div className="text-[11px] text-gray-500">
          Showing <strong>{filteredRates.length}</strong> standardized rate items
        </div>
      </div>

      {/* Master Rates Table */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-50 border-b border-gray-200 text-gray-700 font-bold text-[10px] uppercase">
              <tr>
                <th className="p-3.5">Service Name & Category</th>
                <th className="p-3.5 bg-blue-50/50">
                  <div className="text-blue-900 font-bold">Tier 1: Cars ≤1800cc</div>
                  <div className="text-[9px] text-blue-700 font-normal">Corolla / Civic / Alto / Yaris</div>
                </th>
                <th className="p-3.5 bg-amber-50/50">
                  <div className="text-amber-900 font-bold">Tier 2: SUVs & Trucks</div>
                  <div className="text-[9px] text-amber-700 font-normal">Hilux / Fortuner / Vigo / Revo</div>
                </th>
                <th className="p-3.5 bg-purple-50/50">
                  <div className="text-purple-900 font-bold">Tier 3: Flagship 4x4</div>
                  <div className="text-[9px] text-purple-700 font-normal">Land Cruiser / Prado / Hiace</div>
                </th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredRates.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                  {/* Service Name */}
                  <td className="p-3.5">
                    <div className="font-bold text-gray-900 text-xs">{item.displayName}</div>
                    <div className="text-[10px] text-gray-400 font-mono">Original: {item.originalName}</div>
                    <span className="inline-block mt-1 px-2 py-0.5 rounded-full bg-gray-100 text-gray-600 text-[10px] font-semibold">
                      {item.category}
                    </span>
                  </td>

                  {/* Tier 1 */}
                  <td className="p-3.5 bg-blue-50/20 font-mono">
                    <div className="text-gray-900 font-bold">
                      Actual: PKR {item.rates.cars_sedans.actual.toLocaleString()}
                    </div>
                    <div className="text-[10px] text-blue-700 font-medium">
                      Least: PKR {item.rates.cars_sedans.least.toLocaleString()}
                    </div>
                  </td>

                  {/* Tier 2 */}
                  <td className="p-3.5 bg-amber-50/20 font-mono">
                    <div className="text-gray-900 font-bold">
                      Actual: PKR {item.rates.suvs.actual.toLocaleString()}
                    </div>
                    <div className="text-[10px] text-amber-700 font-medium">
                      Least: PKR {item.rates.suvs.least.toLocaleString()}
                    </div>
                  </td>

                  {/* Tier 3 */}
                  <td className="p-3.5 bg-purple-50/20 font-mono">
                    <div className="text-gray-900 font-bold">
                      Actual: PKR {item.rates.heavy_luxury.actual.toLocaleString()}
                    </div>
                    <div className="text-[10px] text-purple-700 font-medium">
                      Least: PKR {item.rates.heavy_luxury.least.toLocaleString()}
                    </div>
                  </td>

                  {/* Actions */}
                  <td className="p-3.5 text-right">
                    {(currentUser.role === 'owner_admin' || currentUser.role === 'receptionist') && (
                      <button
                        onClick={() => handleStartEdit(item)}
                        className="p-1.5 bg-gray-100 hover:bg-red-50 hover:text-red-700 text-gray-700 rounded-lg transition-colors cursor-pointer"
                        title="Edit Master Rate"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Rate Modal */}
      {editingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="bg-white max-w-lg w-full rounded-2xl p-5 border border-gray-200 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div>
                <h3 className="font-bold text-gray-900 text-sm">{editingItem.displayName}</h3>
                <span className="text-[11px] text-gray-500">{editingItem.category}</span>
              </div>
              <button
                onClick={() => setEditingItem(null)}
                className="text-gray-400 hover:text-gray-600 text-xs font-bold"
              >
                Cancel
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4 text-xs">
              {/* Tier 1 */}
              <div className="p-3 bg-blue-50/60 rounded-xl border border-blue-200 space-y-2">
                <span className="font-bold text-blue-900">Tier 1: Cars & Sedans ≤1800cc</span>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] font-bold text-gray-600">Actual Rate (PKR)</label>
                    <input
                      type="number"
                      value={editActualTier1}
                      onChange={(e) => setEditActualTier1(Number(e.target.value))}
                      className="w-full px-2 py-1 bg-white border border-gray-300 rounded font-mono font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-600">Least Rate (PKR)</label>
                    <input
                      type="number"
                      value={editLeastTier1}
                      onChange={(e) => setEditLeastTier1(Number(e.target.value))}
                      className="w-full px-2 py-1 bg-white border border-gray-300 rounded font-mono font-bold"
                    />
                  </div>
                </div>
              </div>

              {/* Tier 2 */}
              <div className="p-3 bg-amber-50/60 rounded-xl border border-amber-200 space-y-2">
                <span className="font-bold text-amber-900">Tier 2: SUVs, Hilux, Fortuner, Vigo</span>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] font-bold text-gray-600">Actual Rate (PKR)</label>
                    <input
                      type="number"
                      value={editActualTier2}
                      onChange={(e) => setEditActualTier2(Number(e.target.value))}
                      className="w-full px-2 py-1 bg-white border border-gray-300 rounded font-mono font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-600">Least Rate (PKR)</label>
                    <input
                      type="number"
                      value={editLeastTier2}
                      onChange={(e) => setEditLeastTier2(Number(e.target.value))}
                      className="w-full px-2 py-1 bg-white border border-gray-300 rounded font-mono font-bold"
                    />
                  </div>
                </div>
              </div>

              {/* Tier 3 */}
              <div className="p-3 bg-purple-50/60 rounded-xl border border-purple-200 space-y-2">
                <span className="font-bold text-purple-900">Tier 3: Land Cruiser, Prado, Hiace</span>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] font-bold text-gray-600">Actual Rate (PKR)</label>
                    <input
                      type="number"
                      value={editActualTier3}
                      onChange={(e) => setEditActualTier3(Number(e.target.value))}
                      className="w-full px-2 py-1 bg-white border border-gray-300 rounded font-mono font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-600">Least Rate (PKR)</label>
                    <input
                      type="number"
                      value={editLeastTier3}
                      onChange={(e) => setEditLeastTier3(Number(e.target.value))}
                      className="w-full px-2 py-1 bg-white border border-gray-300 rounded font-mono font-bold"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="px-3.5 py-1.5 bg-gray-100 text-gray-700 font-bold rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-red-600 text-white font-bold rounded-lg shadow-xs"
                >
                  Save Master Rates
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
