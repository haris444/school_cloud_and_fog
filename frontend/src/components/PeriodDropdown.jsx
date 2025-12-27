import { colors } from '../config/colors.js';

const periodOptions = [
  { value: 7, label: 'Last 7 days' },
  { value: 14, label: 'Last 14 days' },
  { value: 30, label: 'Last 30 days' },
  { value: 90, label: 'Last 90 days' },
  { value: 365, label: 'Last year' },
];

const PeriodDropdown = ({ value, onChange, disabled = false }) => {
  const selectStyle = {
    padding: '6px 12px',
    fontSize: '13px',
    border: `1px solid ${colors.border}`,
    borderRadius: '6px',
    backgroundColor: colors.surface,
    color: colors.text,
    cursor: disabled ? 'not-allowed' : 'pointer',
    outline: 'none',
    opacity: disabled ? 0.6 : 1,
  };

  return (
    <select
      style={selectStyle}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      disabled={disabled}
    >
      {periodOptions.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  );
};

export default PeriodDropdown;
