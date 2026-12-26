import AsyncStorage from '@react-native-async-storage/async-storage';

// Kullanicinin varsayilan fakultesi telefonda saklanir (Hafta 8).
const MY_FACULTY_KEY = 'nereyegit_my_faculty';

export async function loadMyFacultyId(): Promise<number | null> {
  const raw = await AsyncStorage.getItem(MY_FACULTY_KEY);
  if (raw === null) return null;
  const parsed = Number.parseInt(raw, 10);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
}

export async function saveMyFacultyId(facultyId: number | null): Promise<void> {
  if (facultyId === null) {
    await AsyncStorage.removeItem(MY_FACULTY_KEY);
  } else {
    await AsyncStorage.setItem(MY_FACULTY_KEY, String(facultyId));
  }
}
