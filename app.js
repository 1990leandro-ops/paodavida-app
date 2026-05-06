import React from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Share,
  SafeAreaView,
} from "react-native";

import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createClient } from "@supabase/supabase-js";

// =========================
// SUPABASE
// =========================
const SUPABASE_URL = "https://uyfvxtyvpuhysdjdzbwp.supabase.co";
const SUPABASE_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV5ZnZ4dHl2cHVoeXNkamR6YndwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE5ODM0MzEsImV4cCI6MjA4NzU1OTQzMX0.VI7mQR8potnYwFmXALY2nYyqqqIdiif0lLzYu11Etto";

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// =========================
// CORES
// =========================
const colors = {
  bg: "#F2F5F8",
  card: "#FFFFFF",
  text: "#0B1220",
  muted: "#6B7280",
  primary: "#0B5FFF",
  border: "#E5E7EB",
};

// =========================
// COMPONENTES
// =========================
function Btn({ title, onPress, kind = "primary" }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={{
        paddingVertical: 12,
        borderRadius: 12,
        backgroundColor: kind === "primary" ? colors.primary : colors.card,
        borderWidth: kind === "primary" ? 0 : 1,
        borderColor: colors.border,
        alignItems: "center",
        marginTop: 6,
      }}
    >
      <Text
        style={{
          color: kind === "primary" ? "#fff" : colors.text,
          fontWeight: "700",
        }}
      >
        {title}
      </Text>
    </TouchableOpacity>
  );
}

function Card({ children }) {
  return (
    <View
      style={{
        backgroundColor: colors.card,
        borderRadius: 16,
        padding: 14,
        borderWidth: 1,
        borderColor: colors.border,
        marginBottom: 12,
      }}
    >
      {children}
    </View>
  );
}

// =========================
// LOGIN
// =========================
function LoginScreen() {
  const [email, setEmail] = React.useState("");
  const [senha, setSenha] = React.useState("");
  const [loading, setLoading] = React.useState(false);

  async function entrar() {
    if (!email || !senha) {
      Alert.alert("Atenção", "Informe e-mail e senha.");
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password: senha,
      });

      if (error) throw error;
    } catch (e) {
      Alert.alert("Erro", e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={{ padding: 18, flex: 1, justifyContent: "center" }}>
        <Text style={{ fontSize: 28, fontWeight: "900" }}>Pão da Vida</Text>

        <TextInput
          placeholder="E-mail"
          value={email}
          onChangeText={setEmail}
          style={{ marginTop: 20, backgroundColor: "#fff", padding: 12, borderRadius: 10 }}
        />

        <TextInput
          placeholder="Senha"
          secureTextEntry
          value={senha}
          onChangeText={setSenha}
          style={{ marginTop: 10, backgroundColor: "#fff", padding: 12, borderRadius: 10 }}
        />

        <View style={{ marginTop: 20 }}>
          {loading ? <ActivityIndicator /> : <Btn title="Entrar" onPress={entrar} />}
        </View>
      </View>
    </SafeAreaView>
  );
}

// =========================
// VERSÍCULO
// =========================
function VersiculosScreen() {
  const [versiculo, setVersiculo] = React.useState("");

  React.useEffect(() => {
    buscar();
  }, []);

  async function buscar() {
    try {
      const res = await fetch("https://www.abibliadigital.com.br/api/verses/nvi/random");
      const data = await res.json();
      setVersiculo(`${data.text} - ${data.book.name} ${data.chapter}:${data.number}`);
    } catch (e) {
      console.log(e);
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={{ padding: 18 }}>
        <Card>
          <Text style={{ fontWeight: "800" }}>Versículo do dia</Text>
          <Text style={{ marginTop: 10 }}>{versiculo || "Carregando..."}</Text>
        </Card>
      </View>
    </SafeAreaView>
  );
}

// =========================
// GALERIA
// =========================
function GaleriaScreen() {
  const [fotos, setFotos] = React.useState([]);

  React.useEffect(() => {
    carregar();
  }, []);

  async function carregar() {
    const { data } = await supabase.from("galeria").select("*");
    setFotos(data || []);
  }

  async function compartilhar(url) {
    await Share.share({ message: url });
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <FlatList
        data={fotos}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <Card>
            <Image source={{ uri: item.imagem }} style={{ height: 200, borderRadius: 10 }} />
            <Btn title="Compartilhar" onPress={() => compartilhar(item.imagem)} />
          </Card>
        )}
      />
    </SafeAreaView>
  );
}

// =========================
// PERFIL
// =========================
function PerfilScreen() {
  const [email, setEmail] = React.useState("");

  React.useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setEmail(data?.user?.email || "");
    });
  }, []);

  async function sair() {
    await supabase.auth.signOut();
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={{ padding: 18 }}>
        <Card>
          <Text>Logado como:</Text>
          <Text style={{ fontWeight: "bold" }}>{email}</Text>
          <Btn title="Sair" onPress={sair} kind="secondary" />
        </Card>
      </View>
    </SafeAreaView>
  );
}

// =========================
// ADMIN
// =========================
function AdminScreen() {
  const [role, setRole] = React.useState("");

  React.useEffect(() => {
    verificar();
  }, []);

  async function verificar() {
    const { data: userData } = await supabase.auth.getUser();
    const user = userData.user;

    if (!user) return;

    const { data } = await supabase
      .from("users")
      .select("role")
      .eq("email", user.email)
      .single();

    if (data?.role === "admin") setRole("admin");
  }

  if (role !== "admin") {
    return (
      <View style={{ padding: 20 }}>
        <Text>Sem acesso</Text>
      </View>
    );
  }

  return (
    <View style={{ padding: 20 }}>
      <Text>Painel Administrativo</Text>
    </View>
  );
}

// =========================
// TABS
// =========================
const Tab = createBottomTabNavigator();

function MainTabs() {
  return (
    <Tab.Navigator>
      <Tab.Screen name="Versículos" component={VersiculosScreen} />
      <Tab.Screen name="Galeria" component={GaleriaScreen} />
      <Tab.Screen name="Perfil" component={PerfilScreen} />
      <Tab.Screen name="Admin" component={AdminScreen} />
    </Tab.Navigator>
  );
}

// =========================
// APP PRINCIPAL
// =========================
export default function App() {
  const [session, setSession] = React.useState(null);

  React.useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_, session) => {
        setSession(session);
      }
    );

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  return (
    <NavigationContainer>
      {session ? <MainTabs /> : <LoginScreen />}
    </NavigationContainer>
  );
}
