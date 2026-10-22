export class MysticCompanion {
  state = "SLEEPING";

  awaken() {
    this.state = "ONLINE";

    console.log("🧠 Người Thần Bí đã thức tỉnh");
  }
}
