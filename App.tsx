import React, { useState } from "react";
import {
  SafeAreaView,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
  Clipboard,
} from "react-native";

// IMPORTANT: Replace with your actual OpenAI API key
const OPENAI_API_KEY = "";

export default function App() {
  const [topic, setTopic] = useState("");
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState("");
  const [conversationHistory, setConversationHistory] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [copied, setCopied] = useState(false);

  const categories = [
    { id: "startup", name: "Startup Ideas", icon: "🚀" },
    { id: "saas", name: "SaaS Products", icon: "☁️" },
    { id: "app", name: "App Concepts", icon: "📱" },
    { id: "ai", name: "AI Tools", icon: "🤖" },
    { id: "side_hustle", name: "Side Hustles", icon: "💰" },
    { id: "content", name: "Content Ideas", icon: "✍️" },
    { id: "automation", name: "Automations", icon: "⚙️" },
    { id: "api", name: "API Projects", icon: "🔌" },
  ];

  const categoryQuestions = {
    startup: "Generate 5 unique and profitable startup ideas for 2025 that a solo developer could build. Include the problem it solves, target audience, and a one-line pitch for each.",
    saas: "Give me 5 SaaS product ideas with strong recurring revenue potential. For each, include the niche, core features, pricing model suggestion, and why it would succeed.",
    app: "Generate 5 innovative mobile app ideas that haven't been overdone. Include the concept, key features, monetization strategy, and the type of user it's built for.",
    ai: "Suggest 5 AI-powered tool ideas that solve real problems for developers, creators, or businesses. Include what AI model/API to use, the core functionality, and a market angle.",
    side_hustle: "Give me 5 creative side hustle ideas for a developer or tech-savvy person. Include startup cost, expected income range, time to first dollar, and required skills.",
    content: "Generate 5 high-engagement content ideas for a tech/developer audience on YouTube, Twitter/X, or a blog. Include the hook, format, why it works, and call-to-action ideas.",
    automation: "Give me 5 automation ideas using tools like Zapier, Make, Python, or n8n that could save businesses 10+ hours/week. Include the workflow, tools needed, and sellable value.",
    api: "Suggest 5 interesting side project APIs or developer tools that could be built and monetized. Include the use case, tech stack suggestion, and a business model idea.",
  };

  const askLeetBrainAI = async (userQuestion) => {
    if (!userQuestion.trim()) {
      return Alert.alert("Empty Prompt", "Please enter a topic or select a category.");
    }

    try {
      setLoading(true);
      setResponse("");

      const systemPrompt = `You are LeetBrain AI — a sharp, no-fluff idea generator built for developers, makers, and entrepreneurs who want to build and ship. Your job is to generate bold, actionable, copy-paste-ready ideas that people can actually build on.

Your style:
- Be direct, structured, and concrete. No vague buzzwords.
- Use numbered lists and clear formatting so users can copy easily.
- Each idea should include specific details: tech stack, audience, monetization angle, and a "build it this weekend" vibe.
- Think like a YC founder meets a senior dev. Practical meets ambitious.
- Format responses in a copy-paste-friendly way with clear sections.

Always end your response with: 
💡 **LeetBrain Tip:** [One actionable insight to get started fast]`;

      const messages = [
        { role: "system", content: systemPrompt },
        ...conversationHistory,
        { role: "user", content: userQuestion },
      ];

      const apiResponse = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${OPENAI_API_KEY}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: messages,
          max_tokens: 1200,
          temperature: 0.85,
        }),
      });

      const data = await apiResponse.json();

      if (data.choices && data.choices[0] && data.choices[0].message) {
        const aiResponse = data.choices[0].message.content;
        setResponse(aiResponse);
        setConversationHistory([
          ...conversationHistory,
          { role: "user", content: userQuestion },
          { role: "assistant", content: aiResponse },
        ]);
      } else {
        Alert.alert("Error", "No response received. Please check your API key.");
      }
    } catch (error) {
      Alert.alert("Error", "Failed to connect. Check your API key and internet connection.");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleCategorySelect = (categoryId) => {
    setSelectedCategory(categoryId);
    const question = categoryQuestions[categoryId];
    setTopic(question);
    askLeetBrainAI(question);
  };

  const handleCopy = () => {
    Clipboard.setString(response);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const resetSession = () => {
    setTopic("");
    setResponse("");
    setConversationHistory([]);
    setSelectedCategory(null);
    setCopied(false);
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.inner} keyboardShouldPersistTaps="handled">

          {/* ── HEADER ── */}
          <View style={styles.header}>
            <View style={styles.logoRow}>
              <Text style={styles.logoBracket}>{"{"}</Text>
              <Text style={styles.logoText}>LeetBrain</Text>
              <Text style={styles.logoBracket}>{"}"}</Text>
            </View>
            <Text style={styles.logoAI}>AI</Text>
            <Text style={styles.subtitle}>
              Generate ideas. Copy. Build. Ship. 🚀
            </Text>
            <View style={styles.tagRow}>
              {["#maker", "#devtools", "#buildinpublic", "#solodev"].map((tag) => (
                <Text key={tag} style={styles.tag}>{tag}</Text>
              ))}
            </View>
          </View>

          {/* ── CATEGORY GRID ── */}
          {!response && (
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>
                <Text style={styles.sectionAccent}>// </Text>
                Pick a category
              </Text>
              <View style={styles.grid}>
                {categories.map((cat) => (
                  <TouchableOpacity
                    key={cat.id}
                    style={[
                      styles.card,
                      selectedCategory === cat.id && styles.cardActive,
                    ]}
                    onPress={() => handleCategorySelect(cat.id)}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.cardIcon}>{cat.icon}</Text>
                    <Text style={styles.cardLabel}>{cat.name}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          {/* ── INPUT ── */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>
              <Text style={styles.sectionAccent}>// </Text>
              Or describe your idea prompt
            </Text>
            <TextInput
              style={styles.input}
              placeholder='e.g. "Give me 5 micro-SaaS ideas for developers..."'
              placeholderTextColor="#3a4a5c"
              multiline
              value={topic}
              onChangeText={setTopic}
            />
            <TouchableOpacity
              style={[styles.button, loading && styles.buttonDisabled]}
              onPress={() => askLeetBrainAI(topic)}
              disabled={loading}
              activeOpacity={0.8}
            >
              {loading ? (
                <View style={styles.buttonInner}>
                  <ActivityIndicator color="#0ff" size="small" />
                  <Text style={[styles.buttonText, { marginLeft: 10 }]}>
                    Generating...
                  </Text>
                </View>
              ) : (
                <Text style={styles.buttonText}>
                  {response ? "⚡ Generate More" : "⚡ Generate Ideas"}
                </Text>
              )}
            </TouchableOpacity>
          </View>

          {/* ── RESPONSE ── */}
          {response && (
            <View style={styles.section}>
              <View style={styles.responseHeader}>
                <Text style={styles.sectionLabel}>
                  <Text style={styles.sectionAccent}>// </Text>
                  Output
                </Text>
                <View style={styles.responseActions}>
                  <TouchableOpacity
                    style={[styles.actionBtn, copied && styles.actionBtnSuccess]}
                    onPress={handleCopy}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.actionBtnText}>
                      {copied ? "✓ Copied!" : "📋 Copy"}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.actionBtn}
                    onPress={resetSession}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.actionBtnText}>↺ Reset</Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.terminalBox}>
                <View style={styles.terminalBar}>
                  <View style={[styles.dot, { backgroundColor: "#ff5f57" }]} />
                  <View style={[styles.dot, { backgroundColor: "#ffbd2e" }]} />
                  <View style={[styles.dot, { backgroundColor: "#28c940" }]} />
                  <Text style={styles.terminalTitle}>leetbrain_output.txt</Text>
                </View>
                <Text style={styles.responseText}>{response}</Text>
              </View>

              <TouchableOpacity
                style={styles.followUpBtn}
                onPress={() => {
                  setTopic("");
                }}
                activeOpacity={0.7}
              >
                <Text style={styles.followUpText}>
                  💬 Ask a follow-up question below ↑
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {/* ── FOOTER ── */}
          {!response && (
            <View style={styles.footer}>
              <Text style={styles.footerCode}>
                {"while(true) { build(); ship(); grow(); }"}
              </Text>
              <Text style={styles.footerSub}>
                Ideas are free. Execution is everything.
              </Text>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// ── STYLES ──────────────────────────────────────────────────────────────────
const CYAN = "#00e5ff";
const GREEN = "#00ff88";
const BG = "#080d12";
const SURFACE = "#0d1620";
const SURFACE2 = "#111d2b";
const BORDER = "#1a2d40";
const TEXT = "#c8d8e8";
const MUTED = "#4a6070";

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BG,
  },
  inner: {
    padding: 20,
    paddingBottom: 50,
  },

  // Header
  header: {
    alignItems: "center",
    marginTop: 20,
    marginBottom: 30,
  },
  logoRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  logoBracket: {
    fontSize: 38,
    fontWeight: "900",
    color: CYAN,
  },
  logoText: {
    fontSize: 38,
    fontWeight: "900",
    color: "#ffffff",
    letterSpacing: -1,
    marginHorizontal: 4,
  },
  logoAI: {
    fontSize: 14,
    fontWeight: "700",
    color: GREEN,
    letterSpacing: 6,
    marginTop: -4,
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 14,
    color: TEXT,
    textAlign: "center",
    marginBottom: 12,
    letterSpacing: 0.3,
  },
  tagRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 6,
  },
  tag: {
    fontSize: 11,
    color: CYAN,
    backgroundColor: "#001a2e",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#003355",
    marginHorizontal: 3,
  },

  // Section
  section: {
    marginBottom: 24,
  },
  sectionLabel: {
    fontSize: 13,
    color: MUTED,
    fontFamily: Platform.OS === "ios" ? "Courier New" : "monospace",
    marginBottom: 12,
    letterSpacing: 0.5,
  },
  sectionAccent: {
    color: CYAN,
  },

  // Category Grid
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  card: {
    width: "48%",
    backgroundColor: SURFACE,
    padding: 16,
    borderRadius: 10,
    marginBottom: 10,
    alignItems: "center",
    borderWidth: 1,
    borderColor: BORDER,
  },
  cardActive: {
    backgroundColor: "#001a2e",
    borderColor: CYAN,
    shadowColor: CYAN,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 10,
  },
  cardIcon: {
    fontSize: 30,
    marginBottom: 8,
  },
  cardLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: TEXT,
    textAlign: "center",
  },

  // Input
  input: {
    backgroundColor: SURFACE,
    padding: 14,
    borderRadius: 10,
    fontSize: 15,
    color: "#e0eaf4",
    borderWidth: 1,
    borderColor: BORDER,
    minHeight: 100,
    textAlignVertical: "top",
    marginBottom: 12,
    fontFamily: Platform.OS === "ios" ? "Courier New" : "monospace",
    lineHeight: 22,
  },
  button: {
    backgroundColor: "#001a2e",
    paddingVertical: 16,
    borderRadius: 10,
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: CYAN,
    shadowColor: CYAN,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 6,
  },
  buttonInner: {
    flexDirection: "row",
    alignItems: "center",
  },
  buttonText: {
    color: CYAN,
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  buttonDisabled: {
    opacity: 0.5,
  },

  // Response
  responseHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  responseActions: {
    flexDirection: "row",
    gap: 8,
  },
  actionBtn: {
    backgroundColor: SURFACE2,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: BORDER,
    marginLeft: 8,
  },
  actionBtnSuccess: {
    borderColor: GREEN,
    backgroundColor: "#001a10",
  },
  actionBtnText: {
    color: TEXT,
    fontSize: 12,
    fontWeight: "600",
  },
  terminalBox: {
    backgroundColor: "#060c10",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: BORDER,
    overflow: "hidden",
  },
  terminalBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#0d1a24",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: BORDER,
  },
  dot: {
    width: 11,
    height: 11,
    borderRadius: 6,
    marginRight: 6,
  },
  terminalTitle: {
    color: MUTED,
    fontSize: 11,
    marginLeft: 8,
    fontFamily: Platform.OS === "ios" ? "Courier New" : "monospace",
  },
  responseText: {
    fontSize: 14,
    color: "#b8d8c8",
    lineHeight: 22,
    padding: 16,
    fontFamily: Platform.OS === "ios" ? "Courier New" : "monospace",
  },
  followUpBtn: {
    marginTop: 12,
    alignItems: "center",
    paddingVertical: 10,
  },
  followUpText: {
    color: MUTED,
    fontSize: 13,
    fontStyle: "italic",
  },

  // Footer
  footer: {
    marginTop: 20,
    padding: 20,
    backgroundColor: SURFACE,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: BORDER,
    alignItems: "center",
  },
  footerCode: {
    color: GREEN,
    fontSize: 12,
    fontFamily: Platform.OS === "ios" ? "Courier New" : "monospace",
    marginBottom: 8,
    textAlign: "center",
  },
  footerSub: {
    color: MUTED,
    fontSize: 11,
    fontStyle: "italic",
    textAlign: "center",
  },
});