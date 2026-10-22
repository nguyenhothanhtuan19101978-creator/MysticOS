export function processCommand(command: string) {
  if (command.includes("Hội Đồng")) {
    return "🏛 Đang mở AI Council Chamber";
  }

  if (command.includes("Genesis")) {
    return "🌌 Genesis Portal Activated";
  }

  return "🧠 Tôi đã nhận lệnh Founder";
}
