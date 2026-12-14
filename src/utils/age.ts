export interface BirthdayDetails {
  currentAge: number;
  upcomingAge: number;
  daysUntilBirthday: number;
  isBirthdayToday: boolean;
  formattedBirthDate: string;
}

export function getBirthdayDetails(birthDateStr: string, now: Date = new Date()): BirthdayDetails {
  const parts = birthDateStr.split('-').map((n) => Number.parseInt(n, 10));
  const birthYear = parts[0] || 2010;
  const birthMonth = (parts[1] || 12) - 1; // 0-indexed
  const birthDay = parts[2] || 15;

  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const birthdayThisYear = new Date(today.getFullYear(), birthMonth, birthDay);

  let currentAge = today.getFullYear() - birthYear;
  if (today < birthdayThisYear) {
    currentAge -= 1;
  }
  currentAge = Math.max(0, currentAge);

  const isBirthdayToday =
    today.getMonth() === birthMonth && today.getDate() === birthDay;

  let nextBirthday = birthdayThisYear;
  if (today > birthdayThisYear) {
    nextBirthday = new Date(today.getFullYear() + 1, birthMonth, birthDay);
  }

  const diffMs = nextBirthday.getTime() - today.getTime();
  const daysUntilBirthday = Math.max(0, Math.round(diffMs / (1000 * 60 * 60 * 24)));
  const upcomingAge = isBirthdayToday ? currentAge : currentAge + 1;

  const formattedBirthDate = new Intl.DateTimeFormat('ar-EG', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(birthYear, birthMonth, birthDay));

  return {
    currentAge,
    upcomingAge,
    daysUntilBirthday,
    isBirthdayToday,
    formattedBirthDate,
  };
}
