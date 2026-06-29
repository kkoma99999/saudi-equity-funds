import { BrandLogo } from 'saudi-funds';

const row = {
  display: 'flex',
  gap: 12,
  alignItems: 'center',
  flexWrap: 'wrap',
} as const;

export function Managers() {
  return (
    <div style={row}>
      <BrandLogo name="Al Rajhi Capital" size={40} />
      <BrandLogo name="SNB Capital" size={40} />
      <BrandLogo name="Riyad Capital" size={40} />
      <BrandLogo name="Jadwa Investment" size={40} />
      <BrandLogo name="Alinma Investment" size={40} />
    </div>
  );
}

export function Companies() {
  return (
    <div style={row}>
      <BrandLogo name="Saudi Aramco" size={40} />
      <BrandLogo name="SABIC" size={40} />
      <BrandLogo name="Saudi Telecom Company" size={40} />
      <BrandLogo name="ACWA Power" size={40} />
      <BrandLogo name="Almarai" size={40} />
    </div>
  );
}

export function Sizes() {
  return (
    <div style={row}>
      <BrandLogo name="Al Rajhi Capital" size={28} />
      <BrandLogo name="Al Rajhi Capital" size={40} />
      <BrandLogo name="Al Rajhi Capital" size={56} />
    </div>
  );
}

export function WithLabels() {
  const item = { display: 'flex', gap: 8, alignItems: 'center' } as const;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <span style={item}>
        <BrandLogo name="Saudi Aramco" size={32} /> Saudi Aramco
      </span>
      <span style={item}>
        <BrandLogo name="SABIC" size={32} /> SABIC
      </span>
      <span style={item}>
        <BrandLogo name="Saudi Telecom Company" size={32} /> Saudi Telecom Company
      </span>
    </div>
  );
}
