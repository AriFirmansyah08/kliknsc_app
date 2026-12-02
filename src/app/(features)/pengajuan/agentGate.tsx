import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { AgentStatus } from "../../../services/agent";

const RED = "#E8311A";

type MciIcon = React.ComponentProps<typeof MaterialCommunityIcons>["name"];

const LANGKAH: { icon: MciIcon; label: string }[] = [
  { icon: "card-account-details-outline", label: "Isi data diri" },
  { icon: "camera-outline", label: "Foto KTP & selfie" },
  { icon: "check-decagram-outline", label: "Tunggu verifikasi" },
];

type Props = {
  status: AgentStatus;
  submittedAt?: string | null;
  onRefresh: () => void;
};

export default function AgentGate({ status, submittedAt, onRefresh }: Props) {
  const cfg = getConfig(status, submittedAt);

  return (
    <View style={styles.wrap}>
      <View style={[styles.heroCircle, { backgroundColor: cfg.bg }]}>
        <MaterialCommunityIcons name={cfg.icon} size={44} color={cfg.warna} />
      </View>

      <Text style={styles.judul}>{cfg.judul}</Text>
      <Text style={styles.deskripsi}>{cfg.deskripsi}</Text>

      {cfg.tampilkanLangkah && (
        <View style={styles.card}>
          <Text style={styles.cardLabel}>Cara mulainya</Text>
          <View style={styles.stepRow}>
            {LANGKAH.map((l, i) => (
              <View key={l.label} style={styles.stepItem}>
                <View style={styles.stepBox}>
                  <MaterialCommunityIcons name={l.icon} size={22} color={RED} />
                </View>
                <Text style={styles.stepText}>{l.label}</Text>
                {i < LANGKAH.length - 1 && (
                  <Ionicons name="chevron-forward" size={14} color="#CCC" style={styles.stepArrow} />
                )}
              </View>
            ))}
          </View>
        </View>
      )}

      {cfg.tampilkanInfoPending && (
        <View style={styles.infoRow}>
          <Ionicons name="time-outline" size={18} color="#B7791F" />
          <Text style={styles.infoText}>
            Biasanya diproses dalam 1-2 hari kerja. Kami akan memberi tahu setelah disetujui.
          </Text>
        </View>
      )}

      {cfg.tombol && (
        <Pressable
          style={({ pressed }) => [styles.btn, { backgroundColor: cfg.warna }, pressed && { opacity: 0.85 }]}
          onPress={() => (cfg.tombol!.aksi === "daftar" ? router.push("/agent/daftar" as any) : onRefresh())}
        >
          <Text style={styles.btnText}>{cfg.tombol.label}</Text>
          <Ionicons name="arrow-forward" size={18} color="#fff" />
        </Pressable>
      )}

      {cfg.tombolSekunder && (
        <Pressable style={styles.btnGhost} onPress={onRefresh}>
          <Ionicons name="refresh" size={16} color="#555" />
          <Text style={styles.btnGhostText}>{cfg.tombolSekunder}</Text>
        </Pressable>
      )}
    </View>
  );
}

function getConfig(status: AgentStatus, submittedAt?: string | null) {
  const tglKirim = submittedAt
    ? new Date(submittedAt).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })
    : null;

  switch (status) {
    case "pending":
      return {
        icon: "clock-outline" as MciIcon,
        warna: "#B7791F",
        bg: "#FEF6E4",
        judul: "Pendaftaranmu sedang diproses",
        deskripsi: tglKirim
          ? `Data kamu sudah kami terima pada ${tglKirim}. Kamu bisa mengajukan kredit setelah pendaftaran disetujui.`
          : "Data kamu sudah kami terima. Kamu bisa mengajukan kredit setelah pendaftaran disetujui.",
        tampilkanLangkah: false,
        tampilkanInfoPending: true,
        tombol: null,
        tombolSekunder: "Cek status lagi",
      };

    case "rejected":
      return {
        icon: "close-circle-outline" as MciIcon,
        warna: RED,
        bg: "#FDECEA",
        judul: "Pendaftaran belum disetujui",
        deskripsi: "Silakan periksa kembali data kamu lalu daftar ulang.",
        tampilkanLangkah: true,
        tampilkanInfoPending: false,
        tombol: { label: "Daftar Ulang", aksi: "daftar" },
        tombolSekunder: null,
      };

    case "inactive":
    case "inactive_closing":
      return {
        icon: "pause-circle-outline" as MciIcon,
        warna: "#555",
        bg: "#EDEDED",
        judul: "Status keagenanmu tidak aktif",
        deskripsi: "Untuk mengaktifkan kembali, hubungi tim Nusantara Sakti Group.",
        tampilkanLangkah: false,
        tampilkanInfoPending: false,
        tombol: null,
        tombolSekunder: "Cek status lagi",
      };

    case "none":
    default:
      return {
        icon: "account-plus-outline" as MciIcon,
        warna: RED,
        bg: "#FDECEA",
        judul: "Daftar jadi agen dulu",
        deskripsi:
          "Untuk mengajukan kredit, kamu perlu terdaftar sebagai agen KlikNSC. Prosesnya cuma beberapa menit.",
        tampilkanLangkah: true,
        tampilkanInfoPending: false,
        tombol: { label: "Daftar Sekarang", aksi: "daftar" },
        tombolSekunder: null,
      };
  }
}

const styles = StyleSheet.create({
  wrap: { alignItems: "center", paddingTop: 24 },
  heroCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  judul: { fontSize: 19, fontWeight: "800", color: "#111", textAlign: "center" },
  deskripsi: {
    fontSize: 14,
    color: "#555",
    textAlign: "center",
    lineHeight: 20,
    marginTop: 8,
    paddingHorizontal: 12,
  },
  card: {
    alignSelf: "stretch",
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 16,
    marginTop: 24,
  },
  cardLabel: { fontSize: 12, fontWeight: "700", color: "#888", marginBottom: 12 },
  stepRow: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between" },
  stepItem: { flex: 1, alignItems: "center", position: "relative" },
  stepBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: "#FDECEA",
    alignItems: "center",
    justifyContent: "center",
  },
  stepText: { fontSize: 12, color: "#333", marginTop: 8, textAlign: "center" },
  stepArrow: { position: "absolute", right: -8, top: 16 },
  infoRow: {
    alignSelf: "stretch",
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    backgroundColor: "#FEF6E4",
    borderRadius: 14,
    padding: 14,
    marginTop: 24,
  },
  infoText: { flex: 1, fontSize: 13, color: "#7A5A12", lineHeight: 18 },
  btn: {
    alignSelf: "stretch",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 16,
    paddingVertical: 15,
    marginTop: 28,
  },
  btnText: { color: "#fff", fontSize: 15, fontWeight: "800" },
  btnGhost: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 16,
    padding: 8,
  },
  btnGhostText: { fontSize: 13, color: "#555", fontWeight: "600" },
});