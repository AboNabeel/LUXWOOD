import { PRESET_IMAGES } from '../../data/defaults';
import { SafeImage } from '../SafeImage';

interface ImagePresetPickerProps {
  value: string;
  onChange: (url: string) => void;
  label: string;
  inputId: string;
}

export function ImagePresetPicker({ value, onChange, label, inputId }: ImagePresetPickerProps) {
  return (
    <div className="space-y-3">
      <label htmlFor={inputId} className="block text-xs font-medium text-[#1C1917]">
        {label}
      </label>
      <input
        id={inputId}
        type="text"
        dir="ltr"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="https://... أو اختر صورة جاهزة من الأسفل"
        className="w-full px-3.5 py-2.5 text-sm bg-[#FAFAF9] border border-[#D6D3D1] focus:border-[#8A6232] focus:outline-none text-right"
      />
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
        {PRESET_IMAGES.map((preset) => {
          const selected = value === preset.url;
          return (
            <button
              key={preset.url}
              type="button"
              onClick={() => onChange(preset.url)}
              title={preset.label}
              aria-label={`اختيار صورة: ${preset.label}`}
              className={`relative aspect-[4/3] overflow-hidden border-2 transition-colors cursor-pointer ${
                selected ? 'border-[#8A6232]' : 'border-transparent hover:border-[#A8A29E]'
              }`}
            >
              <SafeImage src={preset.url} alt={preset.label} className="w-full h-full object-cover" />
            </button>
          );
        })}
      </div>
    </div>
  );
}
