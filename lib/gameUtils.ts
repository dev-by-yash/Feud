export function generateGameCode(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

export function generatePlayerId(): string {
  return Math.random().toString(36).substr(2, 9);
}

export function generateTeamId(): string {
  return Math.random().toString(36).substr(2, 9);
}