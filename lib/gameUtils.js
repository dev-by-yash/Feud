function generateGameCode() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

function generatePlayerId() {
  return Math.random().toString(36).substr(2, 9);
}

function generateTeamId() {
  return Math.random().toString(36).substr(2, 9);
}

module.exports = {
  generateGameCode,
  generatePlayerId,
  generateTeamId
};