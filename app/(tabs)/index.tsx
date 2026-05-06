import { useEffect, useState } from "react";
import {
  ScrollView,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
} from "react-native";
import { supabase } from "@/lib/supabase";
import { useRouter } from "expo-router";

export default function Home() {
  const router = useRouter();

  const [versiculo, setVersiculo] = useState("");
  const [referencia, setReferencia] = useState("");
  const [aniversariantes, setAniversariantes] = useState<any[]>([]);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    buscarVersiculo();
    buscarAniversariantes();
    verificarPermissao();
  }, []);

  async function verificarPermissao() {
    const { data: { user } } = await supabase.auth.getUser();

    const { data } = await supabase
      .from("usuarios")
      .select("role")
      .eq("user_id", user?.id)
      .single();

    // ✅ FIX 3: comparação case-insensitive para pegar "Admin", "admin", "ADMIN"
    const role = data?.role?.toLowerCase();
    if (role === "admin" || role === "lider") {
      setIsAdmin(true);
    }
  }

  async function buscarVersiculo() {
    try {
      // ✅ FIX 1: API pública sem autenticação
      const response = await fetch(
        "https://bible-api.com/john+3:16?translation=almeida"
      );
      const json = await response.json();

      setVersiculo(json.text?.trim() ?? "");
      setReferencia(json.reference ?? "");
    } catch (error) {
      console.log("Erro ao buscar versículo:", error);
      setVersiculo("Não foi possível carregar o versículo.");
      setReferencia("");
    }
  }

  async function buscarAniversariantes() {
    const mesAtual = new Date().getMonth() + 1;

    const { data } = await supabase
      .from("membros")
      .select("nome, data_nascimento");

    if (data) {
      const lista = data.filter((membro: any) => {
        const mes = new Date(membro.data_nascimento).getMonth() + 1;
        return mes === mesAtual;
      });
      setAniversariantes(lista);
    }
  }

  return (
    <ScrollView style={styles.container}>

      {/* HEADER */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Text style={styles.titulo}>Pão da Vida</Text>
          <Text style={styles.subtitulo}>Aplicativo da Igreja</Text>
        </View>
      </View>

      {/* IGREJA */}
      <View style={styles.card}>
        <Text style={styles.cardTitulo}>Igreja selecionada</Text>
        <View style={styles.igrejaBox}>
          <Image
            source={require("@/assets/logo.png")}
            style={styles.logo}
          />
          <View>
            <Text style={styles.igrejaNome}>IBA Pão da Vida Ilhéus</Text>
            <Text style={styles.cidade}>Ilhéus</Text>
          </View>
        </View>
        <TouchableOpacity style={styles.botao}>
          <Text style={styles.botaoTexto}>Abrir Instagram</Text>
        </TouchableOpacity>
      </View>

      {/* VERSÍCULO */}
      <View style={styles.card}>
        <Text style={styles.cardTitulo}>Versículo do dia</Text>
        <Text style={styles.versiculo}>"{versiculo}"</Text>
        <Text style={styles.referencia}>{referencia}</Text>
      </View>

      {/* ANIVERSARIANTES */}
      <View style={styles.card}>
        <Text style={styles.cardTitulo}>🎂 Aniversariantes do mês</Text>
        {aniversariantes.length === 0 ? (
          <Text style={styles.textoSuave}>Nenhum aniversariante neste mês.</Text>
        ) : (
          aniversariantes.map((membro, index) => (
            <Text key={index} style={styles.aniversariante}>
              🎉 {membro.nome}
            </Text>
          ))
        )}
      </View>

      {/* ACESSO RÁPIDO */}
      <Text style={styles.acessoTitulo}>Acesso rápido</Text>

      <View style={styles.grid}>

        {/* ✅ FIX 2: onPress adicionado em todos os botões */}
        <TouchableOpacity style={styles.item} onPress={() => router.push("/(tabs)/avisos")}>
          <Text style={styles.icone}>📢</Text>
          <Text style={styles.itemTexto}>Avisos</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.item} onPress={() => router.push("/(tabs)/devocional")}>
          <Text style={styles.icone}>📚</Text>
          <Text style={styles.itemTexto}>Devocional</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.item} onPress={() => router.push("/(tabs)/biblia")}>
          <Text style={styles.icone}>📖</Text>
          <Text style={styles.itemTexto}>Bíblia</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.item} onPress={() => router.push("/(tabs)/galeria")}>
          <Text style={styles.icone}>🖼️</Text>
          <Text style={styles.itemTexto}>Galeria</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.item} onPress={() => router.push("/(tabs)/oracao")}>
          <Text style={styles.icone}>🙏</Text>
          <Text style={styles.itemTexto}>Oração</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.item} onPress={() => router.push("/(tabs)/dizimos")}>
          <Text style={styles.icone}>💰</Text>
          <Text style={styles.itemTexto}>Contribuições</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.item} onPress={() => router.push("/(tabs)/emocoes")}>
          <Text style={styles.icone}>🙂</Text>
          <Text style={styles.itemTexto}>Emoções</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.item} onPress={() => router.push("/membros")}>
          <Text style={styles.icone}>👥</Text>
          <Text style={styles.itemTexto}>Membros</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.item} onPress={() => router.push("/(tabs)/perfil")}>
          <Text style={styles.icone}>👤</Text>
          <Text style={styles.itemTexto}>Perfil</Text>
        </TouchableOpacity>

      </View>

      {/* ADMIN */}
      {isAdmin && (
        <TouchableOpacity
          style={styles.admin}
          onPress={() => router.push("/(admin)")}
        >
          <Text style={styles.adminTexto}>⚙️ Painel Administrativo</Text>
        </TouchableOpacity>
      )}

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f3f4f6" },
  header: { backgroundColor: "#166534", padding: 24, borderBottomLeftRadius: 25, borderBottomRightRadius: 25 },
  headerContent: { marginTop: 10 },
  titulo: { color: "#fff", fontSize: 28, fontWeight: "bold" },
  subtitulo: { color: "#e5e7eb", marginTop: 4 },
  card: { backgroundColor: "#fff", margin: 14, padding: 16, borderRadius: 14, elevation: 2 },
  cardTitulo: { fontSize: 16, fontWeight: "600", marginBottom: 10 },
  igrejaBox: { flexDirection: "row", alignItems: "center", marginBottom: 10 },
  logo: { width: 50, height: 50, marginRight: 10 },
  igrejaNome: { fontSize: 17, fontWeight: "bold" },
  cidade: { color: "#6b7280" },
  botao: { backgroundColor: "#166534", padding: 12, borderRadius: 8, alignItems: "center", marginTop: 8 },
  botaoTexto: { color: "#fff", fontWeight: "bold" },
  versiculo: { fontStyle: "italic", fontSize: 15, lineHeight: 22 },
  referencia: { marginTop: 8, fontWeight: "bold" },
  textoSuave: { color: "#6b7280" },
  aniversariante: { marginTop: 4 },
  acessoTitulo: { fontSize: 18, fontWeight: "bold", marginLeft: 16, marginTop: 8 },
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", paddingHorizontal: 10 },
  item: { width: "47%", backgroundColor: "#fff", padding: 20, borderRadius: 14, alignItems: "center", marginBottom: 12, elevation: 1 },
  icone: { fontSize: 26 },
  itemTexto: { marginTop: 6, fontWeight: "600" },
  admin: { backgroundColor: "#166534", margin: 14, padding: 18, borderRadius: 14, alignItems: "center" },
  adminTexto: { color: "#fff", fontWeight: "bold", fontSize: 16 },
});
