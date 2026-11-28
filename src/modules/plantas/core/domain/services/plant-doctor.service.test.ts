import { PlantDoctorService } from './plant-doctor.service';

describe('PlantDoctorService', () => {
  const doctor = new PlantDoctorService();

  it('provides at least 6 common household plant pest and disease diagnoses', () => {
    const all = doctor.getAllDiagnoses();
    expect(all.length).toBeGreaterThanOrEqual(6);
  });

  it('diagnoses yellow leaves and root rot risks accurately by symptom query', () => {
    const results = doctor.searchBySymptom('hojas amarillas');
    expect(results.length).toBeGreaterThan(0);
    expect(results[0].id).toBe('EXCESO_RIEGO');
    expect(results[0].organicTreatment.length).toBeGreaterThan(10);
  });

  it('diagnoses mealybugs (cochinilla algodonosa) with potassium soap & neem solution', () => {
    const results = doctor.searchBySymptom('cochinilla');
    expect(results.length).toBeGreaterThan(0);
    expect(results[0].organicTreatment.toLowerCase()).toContain('potásico');
  });

  it('formats a clean Telegram morning watering reminder when plants need water', () => {
    const msg = doctor.buildTelegramMorningReminder([
      { nickname: 'Costilla de Adán', roomLocation: 'Sala', urgent: true },
      { nickname: 'Potos Dorado', roomLocation: 'Balcón', urgent: false },
    ]);
    expect(msg).toContain('Costilla de Adán');
    expect(msg).toContain('Potos Dorado');
    expect(msg).toContain('Nuestro Jardín');
  });
});
