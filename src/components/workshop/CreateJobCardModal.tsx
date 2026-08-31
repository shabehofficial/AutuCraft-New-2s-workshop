import React, { useState } from 'react';
import { useDMS } from '../../context/DMSContext';
import { VehicleCategory, JobPriority, DamageMarker } from '../../types';
import {
  X,
  Car,
  User,
  Tag,
  Calendar,
  AlertTriangle,
  Plus,
  Trash2,
  CheckCircle2,
  Shield,
} from 'lucide-react';

interface CreateJobCardModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (jobId: string) => void;
}

export const CreateJobCardModal: React.FC<CreateJobCardModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const {
    customers,
    vehicles,
    rateList,
    addCustomer,
    addVehicle,
    createJobCard,
    currentUser,
  } = useDMS();

  // Wizard Step
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  // Step 1: Customer
  const [isNewCustomer, setIsNewCustomer] = useState(false);
  const [selectedCustomerId, setSelectedCustomerId] = useState(customers[0]?.id || '');
  const [newCustName, setNewCustName] = useState('');
  const [newCustPhone, setNewCustPhone] = useState('');
  const [newCustAddress, setNewCustAddress] = useState('Gujranwala');
  const [newCustType, setNewCustType] = useState<'retail' | 'fleet' | 'vip' | 'corporate'>('retail');

  // Step 2: Vehicle
  const [isNewVehicle, setIsNewVehicle] = useState(false);
  const [selectedVehicleId, setSelectedVehicleId] = useState(vehicles[0]?.id || '');
  const [newVehReg, setNewVehReg] = useState('');
  const [newVehMake, setNewVehMake] = useState('Toyota');
  const [newVehModel, setNewVehModel] = useState('Corolla');
  const [newVehVariant, setNewVehVariant] = useState('1.6 Altis Grande');
  const [newVehYear, setNewVehYear] = useState(2023);
  const [newVehEngineCC, setNewVehEngineCC] = useState(1600);
  const [newVehColor, setNewVehColor] = useState('Super White');
  const [newVehCategory, setNewVehCategory] = useState<VehicleCategory>('cars_sedans');
  const [newVehVin, setNewVehVin] = useState('');
  const [newVehEngine, setNewVehEngine] = useState('');
  const [mileageIn, setMileageIn] = useState<number>(35000);
  const [fuelLevel, setFuelLevel] = useState<'E' | '1/4' | '1/2' | '3/4' | 'F'>('1/2');

  // Step 3: Work Details & Visual Damage
  const [department, setDepartment] = useState<'mechanical' | 'bodyshop' | 'both'>('mechanical');
  const [priority, setPriority] = useState<JobPriority>('normal');
  const [expectedDeliveryDate, setExpectedDeliveryDate] = useState(
    new Date(Date.now() + 86400000).toISOString().split('T')[0]
  );
  const [customerComplaint, setCustomerComplaint] = useState('');
  const [securityRemarks, setSecurityRemarks] = useState('Spare tire, tools, and car registration book verified.');

  // Damage markers
  const [damageMarkers, setDamageMarkers] = useState<DamageMarker[]>([]);
  const [damageType, setDamageType] = useState<'scratch' | 'dent' | 'broken' | 'paint_chip'>('scratch');

  // Step 4: Services
  const [selectedServices, setSelectedServices] = useState<
    {
      rateId: string;
      customRate?: number;
    }[]
  >([]);

  if (!isOpen) return null;

  // Derive current vehicle category
  const activeVehicle = isNewVehicle
    ? null
    : vehicles.find((v) => v.id === selectedVehicleId);
  const effectiveCategory: VehicleCategory = isNewVehicle
    ? newVehCategory
    : activeVehicle?.category || 'cars_sedans';

  // Handle Car Damage Marking Click
  const handleCarDiagramClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);

    const newMarker: DamageMarker = {
      id: `dmg_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      x,
      y,
      type: damageType,
      location: `Body coordinate (${x}%, ${y}%)`,
      severity: 'minor',
      notes: `${damageType.toUpperCase()} marked on vehicle body at (${x}%, ${y}%)`,
    };

    setDamageMarkers([...damageMarkers, newMarker]);
  };

  const handleAddService = (rateId: string) => {
    if (selectedServices.some((s) => s.rateId === rateId)) return;
    const rate = rateList.find((r) => r.id === rateId);
    const defaultRate = rate ? rate.rates[effectiveCategory].actual : 0;
    setSelectedServices([...selectedServices, { rateId, customRate: defaultRate }]);
  };

  const handleRemoveService = (rateId: string) => {
    setSelectedServices(selectedServices.filter((s) => s.rateId !== rateId));
  };

  const handleCustomRateChange = (rateId: string, val: number) => {
    setSelectedServices(
      selectedServices.map((s) => (s.rateId === rateId ? { ...s, customRate: val } : s))
    );
  };

  const handleSubmitJobCard = () => {
    let finalCustomerId = selectedCustomerId;
    let finalVehicleId = selectedVehicleId;

    if (isNewCustomer) {
      const newCust = addCustomer({
        name: newCustName,
        phone: newCustPhone,
        address: newCustAddress,
        city: 'Gujranwala',
        customerType: newCustType,
      });
      finalCustomerId = newCust.id;
    }

    if (isNewVehicle) {
      const newVeh = addVehicle({
        customerId: finalCustomerId,
        registrationNumber: newVehReg.toUpperCase(),
        make: newVehMake,
        model: newVehModel,
        variant: newVehVariant,
        year: newVehYear,
        engineCC: newVehEngineCC,
        color: newVehColor,
        category: newVehCategory,
        vinChassis: newVehVin || `VIN-${Date.now().toString().slice(-6)}`,
        engineNumber: newVehEngine || `ENG-${Date.now().toString().slice(-6)}`,
        currentMileage: mileageIn,
      });
      finalVehicleId = newVeh.id;
    }

    const createdJob = createJobCard({
      customerId: finalCustomerId,
      vehicleId: finalVehicleId,
      mileageIn,
      fuelLevel,
      customerComplaint,
      department,
      priority,
      expectedDeliveryDate,
      selectedServices,
      damageMarkers,
      securityRemarks,
    });

    onSuccess(createdJob.id);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white w-full max-w-4xl rounded-2xl shadow-2xl border border-gray-200 overflow-hidden flex flex-col my-8">
        {/* Header */}
        <div className="px-6 py-4 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-red-600 text-white rounded-xl">
              <Car className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-black text-gray-900">
                New AutoCraft Workshop Job Card
              </h2>
              <p className="text-xs text-gray-500">
                Intake wizard with Master Rate integration & Vehicle Inspection Sheet
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1 text-gray-400 hover:text-gray-700 rounded-lg hover:bg-gray-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Wizard Steps Navigation */}
        <div className="grid grid-cols-4 border-b border-gray-200 bg-white text-xs font-bold text-gray-500">
          {[
            { num: 1, title: '1. Customer Info' },
            { num: 2, title: '2. Vehicle & Category' },
            { num: 3, title: '3. Inspection & Diagram' },
            { num: 4, title: '4. Rates & Review' },
          ].map((st) => (
            <button
              key={st.num}
              onClick={() => setStep(st.num as any)}
              className={`py-3 px-2 text-center border-b-2 transition-all ${
                step === st.num
                  ? 'border-red-600 text-red-600 bg-red-50/40 font-black'
                  : 'border-transparent hover:text-gray-900'
              }`}
            >
              {st.title}
            </button>
          ))}
        </div>

        {/* Wizard Content Body */}
        <div className="p-6 space-y-5 max-h-[65vh] overflow-y-auto">
          {/* STEP 1: Customer */}
          {step === 1 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-gray-100">
                <h3 className="text-xs font-bold text-gray-900 uppercase">Customer Information</h3>
                <button
                  type="button"
                  onClick={() => setIsNewCustomer(!isNewCustomer)}
                  className="text-xs font-bold text-red-600 hover:underline"
                >
                  {isNewCustomer ? 'Select Existing Customer' : '+ Register New Customer'}
                </button>
              </div>

              {isNewCustomer ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block font-bold text-gray-700 mb-1">Customer Full Name *</label>
                    <input
                      type="text"
                      required
                      value={newCustName}
                      onChange={(e) => setNewCustName(e.target.value)}
                      placeholder="e.g. Mian Tariq Mehmood"
                      className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-gray-700 mb-1">Mobile Phone (WhatsApp) *</label>
                    <input
                      type="text"
                      required
                      value={newCustPhone}
                      onChange={(e) => setNewCustPhone(e.target.value)}
                      placeholder="0300 1234567"
                      className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-gray-600 mb-1">Street Address & City</label>
                    <input
                      type="text"
                      value={newCustAddress}
                      onChange={(e) => setNewCustAddress(e.target.value)}
                      placeholder="e.g. Model Town, Gujranwala"
                      className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-gray-600 mb-1">Customer Account Type</label>
                    <select
                      value={newCustType}
                      onChange={(e) => setNewCustType(e.target.value as any)}
                      className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg"
                    >
                      <option value="retail">Retail Individual</option>
                      <option value="corporate">Corporate Fleet Account</option>
                      <option value="vip">VIP Executive</option>
                      <option value="fleet">Commercial Fleet</option>
                    </select>
                  </div>
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Select Customer</label>
                  <select
                    value={selectedCustomerId}
                    onChange={(e) => setSelectedCustomerId(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-xs"
                  >
                    {customers.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} — {c.phone} ({c.address})
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          )}

          {/* STEP 2: Vehicle */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-gray-100">
                <h3 className="text-xs font-bold text-gray-900 uppercase">Vehicle Specifications & Tier</h3>
                <button
                  type="button"
                  onClick={() => setIsNewVehicle(!isNewVehicle)}
                  className="text-xs font-bold text-red-600 hover:underline"
                >
                  {isNewVehicle ? 'Select Existing Vehicle' : '+ Add New Vehicle'}
                </button>
              </div>

              {isNewVehicle ? (
                <div className="space-y-3 text-xs">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div>
                      <label className="block font-bold text-gray-700 mb-1">Registration # *</label>
                      <input
                        type="text"
                        required
                        value={newVehReg}
                        onChange={(e) => setNewVehReg(e.target.value.toUpperCase())}
                        placeholder="e.g. GAZ-23-8899"
                        className="w-full px-3 py-2 font-mono font-bold bg-gray-50 border border-gray-200 rounded-lg uppercase"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-gray-700 mb-1">Make & Model *</label>
                      <input
                        type="text"
                        required
                        value={newVehModel}
                        onChange={(e) => setNewVehModel(e.target.value)}
                        placeholder="e.g. Corolla / Fortuner / Civic"
                        className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-gray-600 mb-1">Variant / Engine CC</label>
                      <input
                        type="text"
                        value={newVehVariant}
                        onChange={(e) => setNewVehVariant(e.target.value)}
                        placeholder="e.g. 1.8 Grande / 2.8 Sigma"
                        className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-gray-900 mb-1">
                      Vehicle Category / Rate Tier (Determines Master Rates) *
                    </label>
                    <select
                      value={newVehCategory}
                      onChange={(e) => setNewVehCategory(e.target.value as any)}
                      className="w-full px-3 py-2.5 bg-red-50/60 border border-red-200 text-red-900 font-bold rounded-lg"
                    >
                      <option value="cars_sedans">
                        Tier 1: Cars & Sedans ≤1800cc (Corolla, Civic, Yaris, City, Alto, Cultus, WagonR, Swift)
                      </option>
                      <option value="suvs">
                        Tier 2: SUVs & Trucks (Hilux, Fortuner, Vigo, Revo, Sportage, Tucson, Haval, Oshan)
                      </option>
                      <option value="heavy_luxury">
                        Tier 3: Flagship Luxury & Vans (Land Cruiser 200/300, Prado, Hiace, Lexus LX, Audi, BMW)
                      </option>
                    </select>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <div>
                      <label className="block font-semibold text-gray-600 mb-1">Model Year</label>
                      <input
                        type="number"
                        value={newVehYear}
                        onChange={(e) => setNewVehYear(Number(e.target.value))}
                        className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg font-mono"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-gray-600 mb-1">Exterior Color</label>
                      <input
                        type="text"
                        value={newVehColor}
                        onChange={(e) => setNewVehColor(e.target.value)}
                        className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-gray-600 mb-1">VIN / Chassis #</label>
                      <input
                        type="text"
                        value={newVehVin}
                        onChange={(e) => setNewVehVin(e.target.value)}
                        placeholder="VIN..."
                        className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg font-mono"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-gray-600 mb-1">Engine Number</label>
                      <input
                        type="text"
                        value={newVehEngine}
                        onChange={(e) => setNewVehEngine(e.target.value)}
                        placeholder="Engine #..."
                        className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg font-mono"
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Choose Vehicle</label>
                    <select
                      value={selectedVehicleId}
                      onChange={(e) => setSelectedVehicleId(e.target.value)}
                      className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-xs"
                    >
                      {vehicles.map((v) => (
                        <option key={v.id} value={v.id}>
                          {v.registrationNumber} — {v.make} {v.model} ({v.variant}) [{v.category.replace(/_/g, ' ')}]
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-gray-100 text-xs">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Odometer Mileage In (KM) *</label>
                  <input
                    type="number"
                    required
                    value={mileageIn}
                    onChange={(e) => setMileageIn(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Fuel Gauge Level *</label>
                  <select
                    value={fuelLevel}
                    onChange={(e) => setFuelLevel(e.target.value as any)}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg font-semibold"
                  >
                    <option value="E">Empty (E)</option>
                    <option value="1/4">1/4 Tank</option>
                    <option value="1/2">1/2 Tank</option>
                    <option value="3/4">3/4 Tank</option>
                    <option value="F">Full Tank (F)</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Inspection, Complaints & Visual Damage Marking */}
          {step === 3 && (
            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Primary Department *</label>
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value as any)}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg font-semibold"
                  >
                    <option value="mechanical">Mechanical (Engine / Tuning / AC / Brakes)</option>
                    <option value="bodyshop">Body Shop (Denting / Baked Paint / Wash)</option>
                    <option value="both">Both Mechanical & Body Shop</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-gray-700 mb-1">Priority</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as any)}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg font-semibold"
                  >
                    <option value="normal">Normal</option>
                    <option value="high">High Priority</option>
                    <option value="urgent">Urgent</option>
                    <option value="vip">VIP Executive</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-gray-700 mb-1">Expected Delivery Date *</label>
                  <input
                    type="date"
                    required
                    value={expectedDeliveryDate}
                    onChange={(e) => setExpectedDeliveryDate(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg font-semibold"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Customer Reported Complaints / Reason *</label>
                <textarea
                  rows={2}
                  required
                  value={customerComplaint}
                  onChange={(e) => setCustomerComplaint(e.target.value)}
                  placeholder="e.g. Engine misfire under load, brake pulsation, minor scrape on front left fender requiring paint."
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg"
                />
              </div>

              {/* Interactive Visual Vehicle Damage Marker */}
              <div className="space-y-2 pt-2 border-t border-gray-100">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-bold text-gray-900">Vehicle Body Damage Inspection Diagram</span>
                    <p className="text-[11px] text-gray-500">
                      Click directly on the car schematic below to plot existing dents, scratches or broken parts.
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] font-semibold text-gray-600">Marker:</span>
                    <select
                      value={damageType}
                      onChange={(e) => setDamageType(e.target.value as any)}
                      className="px-2 py-1 bg-red-50 border border-red-200 text-red-700 font-bold rounded-md"
                    >
                      <option value="scratch">Scratch</option>
                      <option value="dent">Dent</option>
                      <option value="paint_chip">Paint Damage</option>
                      <option value="broken">Broken / Cracked</option>
                    </select>
                  </div>
                </div>

                {/* Vector Car Outline Schematic */}
                <div
                  onClick={handleCarDiagramClick}
                  className="relative w-full h-44 bg-slate-900 rounded-xl border border-gray-300 flex items-center justify-center cursor-crosshair overflow-hidden select-none"
                >
                  <svg viewBox="0 0 400 160" className="w-full h-full opacity-60">
                    {/* Sedan top silhouette */}
                    <path
                      d="M 60 80 Q 90 40 160 40 L 260 40 Q 330 40 360 80 L 360 120 Q 330 140 260 140 L 160 140 Q 90 140 60 120 Z"
                      fill="none"
                      stroke="#94A3B8"
                      strokeWidth="2"
                    />
                    {/* Windshields & roof */}
                    <path d="M 140 50 L 170 65 L 250 65 L 280 50" stroke="#64748B" strokeWidth="1.5" fill="none" />
                    <path d="M 140 130 L 170 115 L 250 115 L 280 130" stroke="#64748B" strokeWidth="1.5" fill="none" />
                    {/* Roof */}
                    <rect x="170" y="65" width="80" height="50" rx="4" stroke="#475569" strokeWidth="1.5" fill="#1E293B" />
                    <text x="70" y="105" fill="#94A3B8" fontSize="10" fontWeight="bold">FRONT</text>
                    <text x="320" y="105" fill="#94A3B8" fontSize="10" fontWeight="bold">REAR</text>
                  </svg>

                  {/* Render plotted damage markers */}
                  {damageMarkers.map((pt) => (
                    <div
                      key={pt.id}
                      style={{ left: `${pt.x}%`, top: `${pt.y}%` }}
                      className="absolute -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-red-600 border-2 border-white shadow-md flex items-center justify-center text-[8px] text-white font-black animate-bounce"
                      title={pt.notes}
                    >
                      !
                    </div>
                  ))}
                </div>

                {damageMarkers.length > 0 && (
                  <div className="flex items-center justify-between text-[11px] text-gray-500">
                    <span>{damageMarkers.length} body damage marker(s) recorded</span>
                    <button
                      type="button"
                      onClick={() => setDamageMarkers([])}
                      className="text-red-600 hover:underline font-bold"
                    >
                      Clear Markers
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STEP 4: Rates, Custom Rates, Least Rate Safeguard & Review */}
          {step === 4 && (
            <div className="space-y-4 text-xs">
              <div>
                <h3 className="font-bold text-gray-900 uppercase mb-1">
                  Select Services from Master Rate Card
                </h3>
                <p className="text-[11px] text-gray-500 mb-3">
                  Applied rates automatically match <strong>{effectiveCategory.replace(/_/g, ' ').toUpperCase()}</strong>.
                </p>

                {/* Service picker list */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-48 overflow-y-auto p-1 bg-gray-50 rounded-xl border border-gray-200">
                  {rateList.map((rate) => {
                    const isSelected = selectedServices.some((s) => s.rateId === rate.id);
                    const tierPricing = rate.rates[effectiveCategory];

                    return (
                      <div
                        key={rate.id}
                        onClick={() => (isSelected ? handleRemoveService(rate.id) : handleAddService(rate.id))}
                        className={`p-2.5 rounded-lg border text-xs cursor-pointer transition-all flex items-center justify-between ${
                          isSelected
                            ? 'bg-red-50 border-red-300 text-red-900 font-bold'
                            : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-100'
                        }`}
                      >
                        <div>
                          <div className="font-bold text-gray-900">{rate.displayName}</div>
                          <div className="text-[10px] text-gray-500">
                            Actual: PKR {tierPricing.actual.toLocaleString()} | Least: PKR {tierPricing.least.toLocaleString()}
                          </div>
                        </div>
                        <input
                          type="checkbox"
                          checked={isSelected}
                          readOnly
                          className="rounded text-red-600 focus:ring-0"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Selected Services Custom Rate & Least Rate Protection Warning */}
              {selectedServices.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-gray-100">
                  <div className="font-bold text-gray-900">Configured Job Services & Pricing</div>
                  <div className="space-y-2">
                    {selectedServices.map((sel) => {
                      const rate = rateList.find((r) => r.id === sel.rateId);
                      if (!rate) return null;
                      const tierPricing = rate.rates[effectiveCategory];
                      const isBelowLeast = (sel.customRate ?? tierPricing.actual) < tierPricing.least;

                      return (
                        <div
                          key={sel.rateId}
                          className={`p-2.5 rounded-xl border text-xs flex items-center justify-between gap-3 ${
                            isBelowLeast ? 'bg-red-50 border-red-300' : 'bg-gray-50 border-gray-200'
                          }`}
                        >
                          <div className="flex-1">
                            <div className="font-bold text-gray-900">{rate.displayName}</div>
                            <div className="text-[10px] text-gray-500">
                              Master Rate: PKR {tierPricing.actual.toLocaleString()} • Minimum Allowed: PKR {tierPricing.least.toLocaleString()}
                            </div>
                            {isBelowLeast && (
                              <div className="text-[10px] font-bold text-red-600 flex items-center gap-1 mt-0.5">
                                <AlertTriangle className="w-3 h-3" />
                                <span>Below Least Rate: Requires Owner Approval before billing!</span>
                              </div>
                            )}
                          </div>

                          <div className="flex items-center gap-2">
                            <div className="w-28">
                              <label className="text-[10px] font-bold text-gray-500 block">Applied Rate (PKR)</label>
                              <input
                                type="number"
                                value={sel.customRate ?? tierPricing.actual}
                                onChange={(e) => handleCustomRateChange(sel.rateId, Number(e.target.value))}
                                className="w-full px-2 py-1 bg-white border border-gray-300 rounded font-mono font-bold text-xs"
                              />
                            </div>
                            <button
                              type="button"
                              onClick={() => handleRemoveService(sel.rateId)}
                              className="text-gray-400 hover:text-red-600 p-1 mt-3"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="pt-2 border-t border-gray-100">
                <label className="block font-bold text-gray-700 mb-1">Security Belongings Verification</label>
                <input
                  type="text"
                  value={securityRemarks}
                  onChange={(e) => setSecurityRemarks(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg"
                />
              </div>
            </div>
          )}
        </div>

        {/* Footer Navigation */}
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold text-xs rounded-xl cursor-pointer"
          >
            Cancel
          </button>

          <div className="flex items-center gap-2">
            {step > 1 && (
              <button
                type="button"
                onClick={() => setStep((step - 1) as any)}
                className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold text-xs rounded-xl cursor-pointer"
              >
                Back
              </button>
            )}

            {step < 4 ? (
              <button
                type="button"
                onClick={() => setStep((step + 1) as any)}
                className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl cursor-pointer shadow-xs"
              >
                Next Step →
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmitJobCard}
                className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white font-black text-xs rounded-xl cursor-pointer shadow-xs flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Create & Dispatch Job Card</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
