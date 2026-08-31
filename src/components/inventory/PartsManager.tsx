import React, { useState } from 'react';
import { useDMS } from '../../context/DMSContext';
import { Part } from '../../types';
import { Package, Search, Plus, AlertTriangle, CheckCircle2, DollarSign, Layers } from 'lucide-react';

export const PartsManager: React.FC = () => {
  const { parts, addPart, jobCards } = useDMS();
  const [search, setSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);

  // Form State
  const [partNumber, setPartNumber] = useState('');
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Fluids & Lubricants');
  const [brand, setBrand] = useState('Toyota Genuine');
  const [supplier, setSupplier] = useState('Authorized Toyota Parts Distributor');
  const [purchasePrice, setPurchasePrice] = useState('');
  const [sellingPrice, setSellingPrice] = useState('');
  const [currentStock, setCurrentStock] = useState('');
  const [minStock, setMinStock] = useState('5');
  const [location, setLocation] = useState('Shelf A-1');
  const [department, setDepartment] = useState<'mechanical' | 'bodyshop' | 'general'>('mechanical');

  const filteredParts = parts.filter((p) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      p.name.toLowerCase().includes(q) ||
      p.partNumber.toLowerCase().includes(q) ||
      p.brand.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q)
    );
  });

  const lowStockParts = parts.filter((p) => p.currentStock <= p.minStock);
  const totalStockValue = parts.reduce((sum, p) => sum + p.sellingPrice * p.currentStock, 0);

  const handleAddPartSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!partNumber || !name || !sellingPrice || !currentStock) return;

    addPart({
      partNumber,
      name,
      category,
      brand,
      supplier,
      purchasePrice: Number(purchasePrice) || Number(sellingPrice) * 0.8,
      sellingPrice: Number(sellingPrice),
      currentStock: Number(currentStock),
      minStock: Number(minStock),
      location,
      department,
      isActive: true,
    });

    setShowAddModal(false);
    setPartNumber('');
    setName('');
    setPurchasePrice('');
    setSellingPrice('');
    setCurrentStock('');
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 bg-red-100 text-red-700 rounded-full text-xs font-bold uppercase">
              Workshop Spare Parts & Consumables
            </span>
            <span className="text-xs text-gray-500 font-semibold">Store Management</span>
          </div>
          <h1 className="text-xl font-black text-gray-900 mt-1">
            Parts Inventory & Material Issuance Station
          </h1>
          <p className="text-xs text-gray-500">
            Track genuine fluids, filters, brake pads, 2K paint materials, ceramic coatings and shelf locations.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors cursor-pointer flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Spare Part</span>
        </button>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-2xs">
          <div className="text-xs font-semibold text-gray-500">Total SKUs in Catalog</div>
          <div className="text-xl font-black text-gray-900 mt-1">{parts.length}</div>
          <div className="text-[11px] text-gray-400">Unique part numbers</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-2xs">
          <div className="text-xs font-semibold text-gray-500">Total Stock Value</div>
          <div className="text-xl font-black text-emerald-700 mt-1 font-mono">
            PKR {totalStockValue.toLocaleString()}
          </div>
          <div className="text-[11px] text-gray-400">Inventory retail value</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-2xs">
          <div className="text-xs font-semibold text-gray-500">Low Stock Alerts</div>
          <div className="text-xl font-black text-red-600 mt-1">{lowStockParts.length}</div>
          <div className="text-[11px] text-red-500 font-semibold">Below minimum threshold</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-2xs">
          <div className="text-xs font-semibold text-gray-500">Parts on Active Jobs</div>
          <div className="text-xl font-black text-blue-600 mt-1">
            {jobCards.reduce((sum, j) => sum + j.parts.length, 0)}
          </div>
          <div className="text-[11px] text-gray-400">Items allocated</div>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-xs flex items-center justify-between gap-3 text-xs">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search part name, part # (e.g. 04152-YZZA6), brand..."
            className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-red-500 text-xs"
          />
        </div>

        <div className="text-gray-500 text-[11px]">
          Showing <strong>{filteredParts.length}</strong> parts
        </div>
      </div>

      {/* Parts Inventory Table */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-50 border-b border-gray-200 text-gray-700 font-bold text-[10px] uppercase">
              <tr>
                <th className="p-3.5">Part Details</th>
                <th className="p-3.5">Category & Brand</th>
                <th className="p-3.5">Purchase Cost</th>
                <th className="p-3.5">Selling Price</th>
                <th className="p-3.5">Stock Level</th>
                <th className="p-3.5">Rack Location</th>
                <th className="p-3.5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredParts.map((part) => {
                const isLow = part.currentStock <= part.minStock;
                return (
                  <tr key={part.id} className="hover:bg-gray-50">
                    <td className="p-3.5">
                      <div className="font-bold text-gray-900">{part.name}</div>
                      <div className="text-[10px] font-mono text-gray-500">SKU: {part.partNumber}</div>
                    </td>
                    <td className="p-3.5">
                      <div className="text-gray-800 font-semibold">{part.brand}</div>
                      <div className="text-[10px] text-gray-500">{part.category}</div>
                    </td>
                    <td className="p-3.5 font-mono text-gray-600">PKR {part.purchasePrice.toLocaleString()}</td>
                    <td className="p-3.5 font-mono font-bold text-gray-900">PKR {part.sellingPrice.toLocaleString()}</td>
                    <td className="p-3.5 font-mono">
                      <span className={`font-bold ${isLow ? 'text-red-600' : 'text-gray-900'}`}>
                        {part.currentStock} Units
                      </span>
                      <div className="text-[10px] text-gray-400">Min: {part.minStock}</div>
                    </td>
                    <td className="p-3.5">
                      <span className="px-2 py-0.5 rounded-md bg-gray-100 text-gray-800 font-mono text-[10px]">
                        {part.location || 'Store Main'}
                      </span>
                    </td>
                    <td className="p-3.5 text-right">
                      {isLow ? (
                        <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-700 text-[10px] font-bold">
                          Low Stock
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                          In Stock
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add New Part Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="bg-white max-w-lg w-full rounded-2xl p-5 border border-gray-200 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div className="font-bold text-gray-900 text-sm">Add New Spare Part to Inventory</div>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-gray-400 hover:text-gray-600 text-xs font-bold"
              >
                Cancel
              </button>
            </div>

            <form onSubmit={handleAddPartSubmit} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Part Number / SKU *</label>
                  <input
                    type="text"
                    required
                    value={partNumber}
                    onChange={(e) => setPartNumber(e.target.value)}
                    placeholder="e.g. 04152-YZZA6"
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Part Name *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Genuine Oil Filter"
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-gray-600 mb-1">Category</label>
                  <input
                    type="text"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-600 mb-1">Brand / Manufacturer</label>
                  <input
                    type="text"
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Purchase Cost (PKR)</label>
                  <input
                    type="number"
                    value={purchasePrice}
                    onChange={(e) => setPurchasePrice(e.target.value)}
                    placeholder="Cost..."
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Selling Price (PKR) *</label>
                  <input
                    type="number"
                    required
                    value={sellingPrice}
                    onChange={(e) => setSellingPrice(e.target.value)}
                    placeholder="Retail..."
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Stock Quantity *</label>
                  <input
                    type="number"
                    required
                    value={currentStock}
                    onChange={(e) => setCurrentStock(e.target.value)}
                    placeholder="Qty..."
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg font-mono font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-gray-600 mb-1">Supplier</label>
                  <input
                    type="text"
                    value={supplier}
                    onChange={(e) => setSupplier(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-600 mb-1">Shelf / Rack Location</label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g. Shelf B-2"
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg font-mono"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-3.5 py-1.5 bg-gray-100 text-gray-700 font-bold rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-red-600 text-white font-bold rounded-lg shadow-xs"
                >
                  Add to Catalog
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
