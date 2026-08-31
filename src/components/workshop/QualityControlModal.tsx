import React, { useState } from 'react';
import { useDMS } from '../../context/DMSContext';
import { JobCard, QCInspectionItem } from '../../types';
import { CheckSquare, X, CheckCircle2, AlertTriangle, ShieldCheck } from 'lucide-react';

interface QualityControlModalProps {
  job: JobCard | null;
  isOpen: boolean;
  onClose: () => void;
}

export const QualityControlModal: React.FC<QualityControlModalProps> = ({
  job,
  isOpen,
  onClose,
}) => {
  const { currentUser, submitQCInspection } = useDMS();

  // 25 Checklist Items initialized to true
  const [checklist, setChecklist] = useState<Record<string, boolean>>({
    qc_oil_level: true,
    qc_coolant_level: true,
    qc_brake_fluid: true,
    qc_fan_belts: true,
    qc_engine_misfire: true,
    qc_fluid_leaks: true,
    qc_ball_joints: true,
    qc_suspension_bushes: true,
    qc_shock_absorbers: true,
    qc_wheel_lugs_torque: true,
    qc_wheel_alignment: true,
    qc_brake_pad_thickness: true,
    qc_handbrake_cable: true,
    qc_abs_sensor: true,
    qc_ac_cooling_temp: true,
    qc_cabin_air_filter: true,
    qc_headlights_indicators: true,
    qc_battery_voltage: true,
    qc_panel_alignment: true,
    qc_paint_color_match: true,
    qc_clearcoat_gloss: true,
    qc_no_overspray: true,
    qc_interior_vacuum: true,
    qc_exterior_wash: true,
    qc_road_test_approved: true,
  });

  const [inspectorRemarks, setInspectorRemarks] = useState('All 25 QC check points verified and passed. Safe for customer release.');
  const [status, setStatus] = useState<'passed' | 'failed' | 'rework_required'>('passed');

  if (!isOpen || !job) return null;

  const toggleCheck = (key: string) => {
    setChecklist((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const sections = [
    {
      category: '1. Engine Bay & Fluids',
      items: [
        { id: 'qc_oil_level', label: 'Engine Oil Level & Dipstick Check' },
        { id: 'qc_coolant_level', label: 'Radiator Coolant Level & Reserve Tank' },
        { id: 'qc_brake_fluid', label: 'Brake Fluid Reservoir & Moisture Level' },
        { id: 'qc_fan_belts', label: 'Drive Belt Tension & Alternator Pulley' },
        { id: 'qc_fluid_leaks', label: 'No Under-Engine Oil/Coolant Leaks' },
      ],
    },
    {
      category: '2. Underchassis & Suspension',
      items: [
        { id: 'qc_ball_joints', label: 'Ball Joints & Tie Rod End Play' },
        { id: 'qc_suspension_bushes', label: 'Lower Control Arm Bushings' },
        { id: 'qc_shock_absorbers', label: 'Struts & Shock Absorbers Leak Check' },
        { id: 'qc_wheel_lugs_torque', label: 'Wheel Lug Nuts Calibrated Torque (110Nm)' },
      ],
    },
    {
      category: '3. 3D Alignment & Brakes',
      items: [
        { id: 'qc_wheel_alignment', label: '3D Laser Alignment & Camber Verified' },
        { id: 'qc_brake_pad_thickness', label: 'Brake Pad Thickness & Rotor Face' },
        { id: 'qc_handbrake_cable', label: 'Handbrake Lever Click Engagement (5-7 clicks)' },
        { id: 'qc_abs_sensor', label: 'ABS Sensor Harness & Dashboard Warning Check' },
      ],
    },
    {
      category: '4. Electrical & Climate Control',
      items: [
        { id: 'qc_ac_cooling_temp', label: 'A/C Center Vent Temp (≤7°C)' },
        { id: 'qc_cabin_air_filter', label: 'AC Cabin Filter Cleaned/Replaced' },
        { id: 'qc_headlights_indicators', label: 'Headlights, High Beams & Indicators' },
        { id: 'qc_battery_voltage', label: 'Battery Cranking Voltage (12.6V - 14.2V)' },
      ],
    },
    {
      category: '5. Body Shop & Paint Finish',
      items: [
        { id: 'qc_panel_alignment', label: 'Panel Gaps & Bumper Clip Alignment' },
        { id: 'qc_paint_color_match', label: 'Paint Tone & Flake Match under Daylight' },
        { id: 'qc_clearcoat_gloss', label: '2K High Gloss Level & Orange Peel Sanding' },
        { id: 'qc_no_overspray', label: 'Clean Rubber Moldings (No Overspray)' },
      ],
    },
    {
      category: '6. Vehicle Detailing & Road Test',
      items: [
        { id: 'qc_interior_vacuum', label: 'Cabin Vacuumed & Mats Replaced' },
        { id: 'qc_exterior_wash', label: 'Body Foam Washed & Tires Dressed' },
        { id: 'qc_road_test_approved', label: 'Final Highway Road Test Signed-Off' },
      ],
    },
  ];

  const handleSaveQC = (e: React.FormEvent) => {
    e.preventDefault();

    const items: QCInspectionItem[] = Object.entries(checklist).map(([id, passed]) => ({
      id,
      label: id.replace(/qc_/g, '').replace(/_/g, ' '),
      passed: Boolean(passed),
    }));

    submitQCInspection(job.id, {
      inspectorName: currentUser.name,
      status,
      items,
      notes: inspectorRemarks,
    });

    onClose();
  };

  const passedCount = Object.values(checklist).filter(Boolean).length;
  const totalCount = Object.keys(checklist).length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white w-full max-w-3xl rounded-2xl shadow-2xl border border-gray-200 overflow-hidden flex flex-col my-6">
        {/* Header */}
        <div className="px-6 py-4 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-red-600 text-white rounded-xl">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-black text-gray-900">
                25-Point Comprehensive Quality Control (QC)
              </h2>
              <p className="text-xs text-gray-500">
                AutoCraft Workshop • {job.vehicleReg} ({job.jobNumber})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="px-3 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-lg text-xs font-bold font-mono">
              Passed: {passedCount} / {totalCount}
            </div>
            <button
              onClick={onClose}
              className="p-1 text-gray-400 hover:text-gray-700 rounded-lg hover:bg-gray-200"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSaveQC} className="p-6 space-y-5 max-h-[65vh] overflow-y-auto text-xs">
          {/* Checklist Sections */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {sections.map((sec, idx) => (
              <div key={idx} className="bg-gray-50 p-3.5 rounded-xl border border-gray-200 space-y-2">
                <div className="font-bold text-gray-900 uppercase text-[11px] border-b border-gray-200 pb-1">
                  {sec.category}
                </div>
                <div className="space-y-1.5">
                  {sec.items.map((item) => (
                    <label
                      key={item.id}
                      className="flex items-center justify-between p-1.5 rounded-lg hover:bg-white cursor-pointer transition-colors"
                    >
                      <span className="text-[11px] text-gray-700 font-medium">{item.label}</span>
                      <input
                        type="checkbox"
                        checked={checklist[item.id] || false}
                        onChange={() => toggleCheck(item.id)}
                        className="rounded text-red-600 focus:ring-0 w-4 h-4 cursor-pointer"
                      />
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Inspector Remarks & Final Result */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 border-t border-gray-100">
            <div className="md:col-span-2">
              <label className="block font-bold text-gray-700 mb-1">Inspector Final Sign-Off Remarks</label>
              <input
                type="text"
                value={inspectorRemarks}
                onChange={(e) => setInspectorRemarks(e.target.value)}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-xs"
              />
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">QC Decision</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as any)}
                className="w-full px-3 py-2 bg-emerald-50 border border-emerald-200 text-emerald-900 font-bold rounded-lg text-xs"
              >
                <option value="passed">PASSED (Release for Billing)</option>
                <option value="rework_required">REWORK REQUIRED</option>
                <option value="failed">FAILED (Return to Bay)</option>
              </select>
            </div>
          </div>

          {/* Footer Submit */}
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-gray-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold text-xs rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white font-black text-xs rounded-xl shadow-xs flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Submit Official QC Certificate</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
