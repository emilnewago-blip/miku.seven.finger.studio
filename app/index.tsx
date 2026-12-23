import { useEffect, useState } from 'react';
import { Image, Pressable, Keyboard, TextInput, Platform, Linking } from 'react-native';
import { createElement } from 'react';
import * as Clipboard from 'expo-clipboard';
import { Button, H1, H3, Paragraph, SizableText, XStack, YStack, ScrollView, Spinner, Slider } from '@blinkdotnew/mobile-ui';
import { Sparkles, LogOut, WandSparkles, Save, Share2, Headphones, Download } from '@blinkdotnew/mobile-ui';
import { Screen } from '@/components/Screen';
import { blink } from '@/lib/blink';
import type { SavedArtRow } from '@/lib/db-types';

const aqua = '#42F5D7';
const ink = '#101719';
const MIN_FINGERS_PER_HAND = 1;
const MAX_FINGERS_PER_HAND = 12;
const MIN_LEGS = 1;
const MAX_LEGS = 8;
const MIN_ARMS = 1;
const MAX_ARMS = 8;
const MIN_FEATURE_AMOUNT = 0;
const MAX_FEATURE_AMOUNT = 100;
const moods = ['Dreamy', 'Cyberpunk', 'Soft anime', 'Concert'];
const styles = [
  'Polished anime',
  'Watercolor storybook',
  'Pixel art sprite',
  'Cel-shaded comic',
  'Dreamy illustration',
  'Art nouveau poster',
  'Oil painting portrait',
  '3D cinematic render',
  'Stop-motion clay figure',
  'Editorial fashion illustration',
];
const styleDirections: Record<string, string> = {
  'Polished anime': 'clean expressive anime linework, luminous eyes, and polished cel-rendered color',
  'Watercolor storybook': 'visible watercolor washes, soft paper texture, loose pigment edges, and storybook charm',
  'Pixel art sprite': 'crisp low-resolution pixel clusters, limited palette, readable sprite silhouette, and intentional dithering',
  'Cel-shaded comic': 'bold ink contours, graphic halftone shadows, punchy comic-book color blocks, and dynamic framing',
  'Dreamy illustration': 'soft colored-pencil and gouache textures, hazy edges, delicate details, and an atmospheric illustrated finish',
  'Art nouveau poster': 'ornamental flowing curves, botanical framing, elegant poster typography shapes without readable text, and jewel-tone flat color',
  'Oil painting portrait': 'rich oil-paint brushwork, layered impasto, museum portrait lighting, and a textured canvas surface',
  '3D cinematic render': 'high-quality stylized 3D character modeling, physically based materials, cinematic depth of field, and studio lighting',
  'Stop-motion clay figure': 'handmade clay character sculpting, tactile fingerprints, miniature stage lighting, and a charming stop-motion film look',
  'Editorial fashion illustration': 'sophisticated fashion illustration, elongated gesture, ink-and-marker accents, fabric-focused detail, and a luxury magazine composition',
};
const outfits = ['Classic teal idol', 'Future streetwear', 'Starlight concert', 'Pastel magical girl', 'Winter stage look', 'Opaque stagewear + translucent outer cape'];
const footwear = ['Her usual boots (footcovered)', 'Bare feet', 'White performance sneakers', 'Platform stage boots', 'Futuristic heeled boots'];
const accessories = ['Headset + red accent', 'Twin-tail ribbons', 'Holographic hair clips', 'Leek microphone', 'Star hair pins'];
const poses = ['Confident stage wave', 'Singing into a mic', 'Peace sign pose', 'Dynamic dance step', 'Synth performance'];
const expressions = ['Bright smile', 'Wink', 'Focused performer', 'Playful grin', 'Serene'];
const eyeShapes = ['Soft rounded', 'Large sparkling', 'Confident sharp', 'Gentle downturned', 'Playful crescent'];
const hairstyles = ['Classic aqua twin tails', 'High twin tails', 'Low twin tails', 'Side ponytail', 'Loose flowing hair'];
type BodyPartCounts = {
  eye: number;
  toe: number;
  hand: number;
  head: number;
  mouth: number;
  nose: number;
  ear: number;
  chin: number;
  thumb: number;
};
const bodyPartCountOptions: Array<{ key: keyof BodyPartCounts; label: string; min: number; max: number }> = [
  { key: 'eye', label: 'Eyes', min: 0, max: 12 },
  { key: 'toe', label: 'Toes', min: 0, max: 20 },
  { key: 'hand', label: 'Hands', min: 0, max: 8 },
  { key: 'head', label: 'Heads', min: 0, max: 6 },
  { key: 'mouth', label: 'Mouths', min: 0, max: 6 },
  { key: 'nose', label: 'Noses', min: 0, max: 6 },
  { key: 'ear', label: 'Ears', min: 0, max: 12 },
  { key: 'chin', label: 'Chins', min: 0, max: 6 },
  { key: 'thumb', label: 'Thumbs', min: 0, max: 12 },
];
const gallery = [
  { title: 'Neon daydream', image: 'https://images.unsplash.com/photo-1519608487953-e999c86e7455?w=900&q=85' },
  { title: 'Future stage', image: 'https://images.unsplash.com/photo-1506157786151-b8491531f063?w=900&q=85' },
  { title: 'Midnight city', image: 'https://images.unsplash.com/photo-1519608487953-e999c86e7455?w=900&q=85&sat=-25' },
];

function buildImagePrompt(scene: string, mood: string, fingersPerHand: number, armCount: number, legCount: number, style: string, outfit: string, accessory: string, pose: string, expression: string, eyeShape: string, hairstyle: string, selectedFootwear: string, bodyPartCounts: BodyPartCounts) {
  const total = fingersPerHand * 2;
  const visualDirection = styleDirections[style] ?? style;
  return `Create original, age-appropriate Hatsune Miku fan art, not a copy of any existing artwork. Scene: ${scene}. Art direction: ${mood}; selected art style: ${style}. Visual treatment: ${visualDirection}. Let the selected art style control the entire image, including line quality, materials, lighting, texture, and composition; do not default to anime unless the selected style is Polished anime. Keep Miku recognizable through her signature aqua twin-tail hair, Vocaloid-inspired headset aesthetic, and teal-and-black color language. Outfit: ${outfit}, tasteful fully clothed stagewear with an opaque base outfit. If a translucent cape is selected, keep translucency limited to the outer cape only; the cape must be layered over the fully opaque outfit and must not reveal the body or undergarments. Hairstyle: ${hairstyle}, preserving her signature aqua color. Eye shape: ${eyeShape}. Footwear: ${selectedFootwear}. Body-part counts: exactly ${bodyPartCounts.eye} eyes, ${bodyPartCounts.toe} toes, ${bodyPartCounts.hand} hands, ${bodyPartCounts.head} heads, ${bodyPartCounts.mouth} mouths, ${bodyPartCounts.nose} noses, ${bodyPartCounts.ear} ears, ${bodyPartCounts.chin} chins, and ${bodyPartCounts.thumb} thumbs. Signature accessories: ${accessory}. Pose: ${pose}. Facial expression: ${expression}. Make the result visually coherent while honoring the requested anatomy. CRITICAL ANATOMY REQUIREMENT: Show exactly ${armCount} clearly visible arms and ${legCount} clearly visible legs. Every visible hand must have exactly ${fingersPerHand} distinct fingers, ${fingersPerHand} on each hand, ${total} total across both hands, separated and countable. Do not hide or crop the requested limbs.`;
}

function ChoiceChips({ label, options, value, onChange }: { label: string; options: string[]; value: string; onChange: (value: string) => void }) {
  return <YStack gap="$2"><SizableText color="#C4D0D0" size="$2">{label}</SizableText><XStack flexWrap="wrap" gap="$2">{options.map((option) => <Pressable key={option} accessibilityRole="button" accessibilityState={{ selected: value === option }} onPress={() => onChange(option)} style={{ paddingHorizontal: 12, paddingVertical: 10, minHeight: 42, justifyContent: 'center', borderRadius: 22, backgroundColor: value === option ? aqua : '#263436' }}><SizableText color={value === option ? ink : '#D8E0E0'} size="$2" fontWeight="600">{option}</SizableText></Pressable>)}</XStack></YStack>;
}

function LivePromptPreview({ scene, mood, style, outfit, footwearChoice, accessory, hairstyle, eyeShape, pose, expression, fingersPerHand, armCount, legCount, bodyPartCounts, promptText }: { scene: string; mood: string; style: string; outfit: string; footwearChoice: string; accessory: string; hairstyle: string; eyeShape: string; pose: string; expression: string; fingersPerHand: number; armCount: number; legCount: number; bodyPartCounts: BodyPartCounts; promptText: string }) {
  const countSummary = Object.entries(bodyPartCounts).map(([part, count]) => `${part} ${count}`).join(' · ');

  return (
    <YStack backgroundColor="#0E2425" borderRadius={16} padding="$3" gap="$3" borderWidth={1} borderColor="#2B7772">
      <XStack alignItems="center" justifyContent="space-between" gap="$2">
        <XStack alignItems="center" gap="$2"><Sparkles size={16} color={aqua} /><SizableText color={aqua} fontWeight="700" size="$3">LIVE PREVIEW</SizableText></XStack>
        <SizableText color="#91BDB7" size="$1">No credits used</SizableText>
      </XStack>
      <YStack gap="$1">
        <SizableText color="white" size="$4" fontWeight="700">{style}</SizableText>
        <SizableText color="#B5EAE1" size="$2">{scene || 'Describe your idea above to see it here.'}</SizableText>
      </YStack>
      <XStack flexWrap="wrap" gap="$2">
        {[mood, outfit, footwearChoice, accessory, hairstyle, eyeShape, pose, expression].map((item) => <YStack key={item} backgroundColor="#183638" borderRadius={18} paddingHorizontal="$2" paddingVertical="$1"><SizableText color="#D8F4EF" size="$1">{item}</SizableText></YStack>)}
      </XStack>
      <YStack backgroundColor="#102D2D" borderRadius={12} padding="$2" gap="$1">
        <SizableText color="#B5EAE1" size="$2" fontWeight="700">Anatomy brief</SizableText>
        <SizableText color={aqua} size="$2">{armCount} arms · {legCount} legs · {fingersPerHand} fingers per hand · {fingersPerHand * 2} total fingers</SizableText>
        <SizableText color="#91BDB7" size="$1">{countSummary}</SizableText>
      </YStack>
      <YStack gap="$1">
        <SizableText color="#91BDB7" size="$1" fontWeight="700">PROMPT SENT TO THE IMAGE MODEL</SizableText>
        <SizableText color="#C4D0D0" size="$2" numberOfLines={4}>{promptText}</SizableText>
      </YStack>
    </YStack>
  );
}

function FingerCountSlider({ value, onValueChange }: { value: number; onValueChange: (value: number) => void }) {
  if (Platform.OS === 'web') {
    return createElement('input', {
      type: 'range',
      min: MIN_FINGERS_PER_HAND,
      max: MAX_FINGERS_PER_HAND,
      step: 1,
      value,
      'aria-label': 'Set fingers per hand',
      onChange: (event: React.ChangeEvent<HTMLInputElement>) => onValueChange(Number(event.currentTarget.value)),
      style: { width: '100%', height: 32, accentColor: aqua, cursor: 'pointer', background: 'transparent' },
    });
  }

  return <Slider min={MIN_FINGERS_PER_HAND} max={MAX_FINGERS_PER_HAND} step={1} value={[value]} onValueChange={(values) => onValueChange(Math.round(values[0] ?? value))} accessibilityLabel="Set fingers per hand" />;
}

function LegCountSlider({ value, onValueChange }: { value: number; onValueChange: (value: number) => void }) {
  if (Platform.OS === 'web') {
    return createElement('input', {
      type: 'range', min: MIN_LEGS, max: MAX_LEGS, step: 1, value,
      'aria-label': 'Set number of legs',
      onChange: (event: React.ChangeEvent<HTMLInputElement>) => onValueChange(Number(event.currentTarget.value)),
      style: { width: '100%', height: 32, accentColor: aqua, cursor: 'pointer', background: 'transparent' },
    });
  }
  return <Slider min={MIN_LEGS} max={MAX_LEGS} step={1} value={[value]} onValueChange={(values) => onValueChange(Math.round(values[0] ?? value))} accessibilityLabel="Set number of legs" />;
}

function ArmCountSlider({ value, onValueChange }: { value: number; onValueChange: (value: number) => void }) {
  if (Platform.OS === 'web') {
    return createElement('input', {
      type: 'range', min: MIN_ARMS, max: MAX_ARMS, step: 1, value,
      'aria-label': 'Set number of arms',
      onChange: (event: React.ChangeEvent<HTMLInputElement>) => onValueChange(Number(event.currentTarget.value)),
      style: { width: '100%', height: 32, accentColor: aqua, cursor: 'pointer', background: 'transparent' },
    });
  }
  return <Slider min={MIN_ARMS} max={MAX_ARMS} step={1} value={[value]} onValueChange={(values) => onValueChange(Math.round(values[0] ?? value))} accessibilityLabel="Set number of arms" />;
}

function BodyPartCountSlider({ label, min, max, value, onValueChange }: { label: string; min: number; max: number; value: number; onValueChange: (value: number) => void }) {
  if (Platform.OS === 'web') {
    return createElement('input', {
      type: 'range', min, max, step: 1, value,
      'aria-label': label,
      onChange: (event: React.ChangeEvent<HTMLInputElement>) => onValueChange(Number(event.currentTarget.value)),
      style: { width: '100%', height: 28, accentColor: aqua, cursor: 'pointer', background: 'transparent' },
    });
  }
  return <Slider min={min} max={max} step={1} value={[value]} onValueChange={(values) => onValueChange(Math.round(values[0] ?? value))} accessibilityLabel={label} />;
}

export default function Home() {
  const [user, setUser] = useState<any>(null);
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [signup, setSignup] = useState(false);
  const [resetMode, setResetMode] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [showSource, setShowSource] = useState(false);
  const [prompt, setPrompt] = useState('Miku beneath a sky of floating glass flowers');
  const [mood, setMood] = useState('Dreamy');
  const [style, setStyle] = useState(styles[0]);
  const [outfit, setOutfit] = useState(outfits[0]);
  const [accessory, setAccessory] = useState(accessories[0]);
  const [pose, setPose] = useState(poses[0]);
  const [expression, setExpression] = useState(expressions[0]);
  const [eyeShape, setEyeShape] = useState(eyeShapes[0]);
  const [hairstyle, setHairstyle] = useState(hairstyles[0]);
  const [selectedFootwear, setSelectedFootwear] = useState(footwear[0]);
  const [fingersPerHand, setFingersPerHand] = useState(7);
  const [armCount, setArmCount] = useState(2);
  const [legCount, setLegCount] = useState(2);
  const [bodyPartCounts, setBodyPartCounts] = useState<BodyPartCounts>({ eye: 2, toe: 10, hand: 2, head: 1, mouth: 1, nose: 1, ear: 2, chin: 1, thumb: 2 });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [art, setArt] = useState('');
  const [savedArt, setSavedArt] = useState<SavedArtRow[]>([]);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');

  const savedArtTable = blink.db.table<SavedArtRow>('saved_art');
  const livePrompt = buildImagePrompt(prompt, mood, fingersPerHand, armCount, legCount, style, outfit, accessory, pose, expression, eyeShape, hairstyle, selectedFootwear, bodyPartCounts);

  useEffect(() => blink.auth.onAuthStateChanged((state) => {
    setUser(state.user);
    if (!state.isLoading) setLoadingAuth(false);
  }), []);

  useEffect(() => {
    if (!user?.id) return;
    savedArtTable.list({ where: { userId: user.id }, orderBy: { createdAt: 'desc' }, limit: 50 })
      .then(setSavedArt)
      .catch((e) => setError(e instanceof Error ? e.message : 'Could not load your saved artwork.'));
  }, [user?.id]);

  const authenticate = async () => {
    setError('');
    setResetSent(false);
    try {
      if (signup) await blink.auth.signUp({ email, password });
      else await blink.auth.signInWithEmail(email, password);
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not sign in. Please try again.'); }
  };

  const requestPasswordReset = async () => {
    setError('');
    setResetSent(false);
    if (!email.trim()) {
      setError('Enter your email address first.');
      return;
    }
    try {
      await blink.auth.sendPasswordResetEmail(email.trim());
      setResetSent(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not send the password reset email. Please try again.');
    }
  };

  const generate = async () => {
    Keyboard.dismiss();
    setBusy(true); setError('');
    const promptText = buildImagePrompt(prompt, mood, fingersPerHand, armCount, legCount, style, outfit, accessory, pose, expression, eyeShape, hairstyle, selectedFootwear, bodyPartCounts);
    try {
      const result = await blink.ai.generateImage({ prompt: promptText });
      setArt(result.data?.[0]?.url ?? '');
      setSavedNotice('');
      if (!result.data?.[0]?.url) setError('The image service returned no image. Please try again.');
    } catch (e) { setError(e instanceof Error ? e.message : 'Image generation failed. Please try again.'); }
    finally { setBusy(false); }
  };

  const copyPrompt = async () => {
    try {
      await Clipboard.setStringAsync(buildImagePrompt(prompt, mood, fingersPerHand, armCount, legCount, style, outfit, accessory, pose, expression, eyeShape, hairstyle, selectedFootwear, bodyPartCounts));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not copy the prompt.');
    }
  };

  const saveArtwork = async () => {
    if (!art || !user?.id) return;
    setSaving(true);
    setError('');
    setSavedNotice('');
    try {
      const row = await savedArtTable.create({
        userId: user.id,
        imageUrl: art,
        scene: prompt,
        style,
        outfit,
        accessories: accessory,
        pose,
        expression,
        eyeShape,
        hairstyle,
        createdAt: new Date().toISOString(),
      });
      setSavedArt((items) => [row, ...items.filter((item) => item.id !== row.id)]);
      setSavedNotice('Saved to your art collection.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save this artwork.');
    } finally {
      setSaving(false);
    }
  };

  const shareArtwork = async () => {
    if (!art) return;
    try {
      if (Platform.OS === 'web' && typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({ title: 'My Miku artwork', text: 'Made in Miku Art Lab', url: art });
      } else {
        await Clipboard.setStringAsync(art);
        setSavedNotice('Image link copied. Share it anywhere.');
      }
    } catch (e) {
      if (e instanceof Error && e.name === 'AbortError') return;
      setError(e instanceof Error ? e.message : 'Could not share the image link.');
    }
  };

  const downloadArtwork = async (imageUrl: string, title: string) => {
    setError('');
    try {
      if (Platform.OS === 'web' && typeof document !== 'undefined') {
        const response = await fetch(imageUrl);
        if (!response.ok) throw new Error('The original image could not be downloaded directly.');
        const imageBlob = await response.blob();
        const objectUrl = URL.createObjectURL(imageBlob);
        const safeTitle = title.trim().replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').slice(0, 48) || 'miku-art';
        const extension = imageBlob.type.includes('jpeg') ? 'jpg' : imageBlob.type.includes('webp') ? 'webp' : 'png';
        const link = document.createElement('a');
        link.href = objectUrl;
        link.download = `${safeTitle}.${extension}`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
        setSavedNotice('Downloaded the full-resolution original image.');
        return;
      }

      await Linking.openURL(imageUrl);
      setSavedNotice('Opened the full-resolution original. Use your device’s image menu to save it.');
    } catch (e) {
      if (Platform.OS === 'web' && typeof window !== 'undefined') {
        window.open(imageUrl, '_blank', 'noopener,noreferrer');
        setSavedNotice('Opened the original image in a new tab. Save it from your browser.');
        return;
      }
      setError(e instanceof Error ? e.message : 'Could not open the original image.');
    }
  };

  const openSavedArt = (item: SavedArtRow) => {
    setArt(item.imageUrl);
    setPrompt(item.scene);
    setStyle(item.style);
    setOutfit(item.outfit);
    setAccessory(item.accessories);
    setPose(item.pose);
    setExpression(item.expression);
    setEyeShape(item.eyeShape);
    setHairstyle(item.hairstyle);
    setSavedNotice('Loaded from your collection.');
  };

  if (loadingAuth) return <Screen backgroundColor={ink} justifyContent="center" alignItems="center"><Spinner color={aqua} /></Screen>;
  if (!user) return (
    <Screen backgroundColor={ink}>
      <YStack flex={1} justifyContent="center" padding="$5" gap="$4" maxWidth={480} width="100%" alignSelf="center">
        <SizableText color={aqua} size="$3" fontWeight="700" letterSpacing={3}>MIKU / ART LAB</SizableText>
        <H1 color="white" fontSize={40}>{resetMode ? 'Reset your password.' : <>Make a little{'\n'}more magic.</>}</H1>
        <Paragraph color="#A7B4B5">{resetMode ? 'We’ll email you a secure link to choose a new password.' : 'Sign in to create your own Miku-inspired artwork. Every prompt includes the studio’s signature seven-finger detail.'}</Paragraph>
        <YStack gap="$3" marginTop="$3">
          <XStack justifyContent="flex-end"><Pressable onPress={() => setShowSource(!showSource)} style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 8 }}><SizableText color={aqua} size="$2" fontWeight="600">{showSource ? 'Hide app code' : 'View full app code'}</SizableText></Pressable></XStack>
          <TextInput placeholder="Email address" placeholderTextColor="#829091" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" style={{ color: 'white', backgroundColor: '#1A2527', padding: 16, borderRadius: 14, fontSize: 16, outlineStyle: 'none' as any }} />
          {!resetMode ? <TextInput placeholder="Password" placeholderTextColor="#829091" value={password} onChangeText={setPassword} secureTextEntry style={{ color: 'white', backgroundColor: '#1A2527', padding: 16, borderRadius: 14, fontSize: 16, outlineStyle: 'none' as any }} /> : null}
          {resetSent ? <Paragraph color={aqua}>If an account exists for that email, a password reset link has been sent.</Paragraph> : null}
          {error ? <Paragraph color="#FF8E8E">{error}</Paragraph> : null}
          <Button backgroundColor={aqua} color={ink} height={52} borderRadius={14} onPress={resetMode ? requestPasswordReset : authenticate}>{resetMode ? 'Send reset link' : signup ? 'Create account' : 'Sign in'}</Button>
          {!signup && !resetMode ? <Pressable onPress={() => { setResetMode(true); setError(''); setResetSent(false); }} style={{ minHeight: 44, justifyContent: 'center' }}><SizableText color={aqua} textAlign="center">Forgot password?</SizableText></Pressable> : null}
          <Pressable onPress={() => { setResetMode(false); setResetSent(false); setError(''); if (!resetMode) setSignup(!signup); }} style={{ minHeight: 44, justifyContent: 'center' }}><SizableText color="#A7B4B5" textAlign="center">{resetMode ? 'Back to sign in' : signup ? 'Already have an account? Sign in' : 'New here? Create an account'}</SizableText></Pressable>
          {showSource ? <YStack gap="$2" marginTop="$2" backgroundColor="#0B1011" borderWidth={1} borderColor="#2B3B3D" borderRadius={14} padding="$3"><SizableText color={aqua} size="$2" fontWeight="700">FULL APP SOURCE</SizableText><Paragraph color="#A7B4B5" size="$2">To view or copy every project file, open the Code tab in the editor. This login screen can reveal a source viewer, but app source is loaded from the editor’s file tree rather than bundled into the login screen.</Paragraph></YStack> : null}
        </YStack>
      </YStack>
    </Screen>
  );

  return (
    <Screen backgroundColor={ink}>
      <ScrollView contentContainerStyle={{ paddingBottom: 48 }}>
        <YStack paddingHorizontal="$4" paddingTop="$4" gap="$5" maxWidth={720} width="100%" alignSelf="center">
          <XStack alignItems="center" justifyContent="space-between">
            <YStack gap="$1"><SizableText color={aqua} size="$2" fontWeight="700" letterSpacing={3}>MIKU / ART LAB</SizableText><H3 color="white" fontSize={24}>Your imagination, rendered.</H3></YStack>
            <Pressable accessibilityLabel="Sign out" onPress={() => blink.auth.signOut()} style={{ padding: 12 }}><LogOut color="#A7B4B5" size={20} /></Pressable>
          </XStack>
          <YStack backgroundColor="#192426" borderRadius={22} padding="$4" gap="$4" borderWidth={1} borderColor="#2B3B3D">
            <XStack gap="$2" alignItems="center"><WandSparkles color={aqua} size={18} /><SizableText color={aqua} fontWeight="700" size="$3">CREATE A SCENE</SizableText></XStack>
            <YStack gap="$2"><SizableText color="#C4D0D0" size="$2">Describe your idea</SizableText><TextInput multiline value={prompt} onChangeText={setPrompt} placeholder="Describe your Miku moment..." placeholderTextColor="#829091" style={{ minHeight: 92, color: 'white', backgroundColor: '#101719', padding: 14, borderRadius: 14, fontSize: 16, textAlignVertical: 'top', outlineStyle: 'none' as any }} /><XStack gap="$2"><Button flex={1} backgroundColor="#263436" color={aqua} height={44} borderRadius={12} onPress={copyPrompt}>{copied ? 'Prompt copied' : 'Copy full prompt'}</Button><Button flex={1} backgroundColor="#263436" color={aqua} height={44} borderRadius={12} onPress={() => setPrompt('Miku on a glowing concert stage, waving to the crowd')}>Preset 1</Button><Button flex={1} backgroundColor="#263436" color={aqua} height={44} borderRadius={12} onPress={() => setPrompt('Miku beneath a sky of floating glass flowers')}>Preset 2</Button></XStack></YStack>
            <ChoiceChips label="Vibe" options={moods} value={mood} onChange={setMood} />
            <ChoiceChips label="Art style" options={styles} value={style} onChange={setStyle} />
            <ChoiceChips label="Outfit" options={outfits} value={outfit} onChange={setOutfit} />
            <ChoiceChips label="Footwear" options={footwear} value={selectedFootwear} onChange={setSelectedFootwear} />
            <ChoiceChips label="Signature accessories" options={accessories} value={accessory} onChange={setAccessory} />
            <ChoiceChips label="Hairstyle" options={hairstyles} value={hairstyle} onChange={setHairstyle} />
            <ChoiceChips label="Eye shape" options={eyeShapes} value={eyeShape} onChange={setEyeShape} />
            <ChoiceChips label="Pose" options={poses} value={pose} onChange={setPose} />
            <ChoiceChips label="Expression" options={expressions} value={expression} onChange={setExpression} />
            <YStack backgroundColor="#102D2D" borderRadius={12} padding="$3" gap="$2">
              <XStack alignItems="center" justifyContent="space-between" gap="$2"><XStack alignItems="center" gap="$2"><Sparkles size={16} color={aqua} /><SizableText color="#B5EAE1" size="$2">Fingers per hand</SizableText></XStack><SizableText color={aqua} fontWeight="700" size="$3">{fingersPerHand} each · {fingersPerHand * 2} total</SizableText></XStack>
              <FingerCountSlider value={fingersPerHand} onValueChange={setFingersPerHand} />
              <XStack justifyContent="space-between"><SizableText color="#91BDB7" size="$1">{MIN_FINGERS_PER_HAND}</SizableText><SizableText color="#91BDB7" size="$1">{MAX_FINGERS_PER_HAND}</SizableText></XStack>
            </YStack>
            <YStack backgroundColor="#102D2D" borderRadius={12} padding="$3" gap="$2">
              <XStack alignItems="center" justifyContent="space-between"><SizableText color="#B5EAE1" size="$2">Arm count</SizableText><SizableText color={aqua} fontWeight="700" size="$3">{armCount}</SizableText></XStack>
              <ArmCountSlider value={armCount} onValueChange={setArmCount} />
              <XStack justifyContent="space-between"><SizableText color="#91BDB7" size="$1">{MIN_ARMS}</SizableText><SizableText color="#91BDB7" size="$1">{MAX_ARMS}</SizableText></XStack>
            </YStack>
            <YStack backgroundColor="#102D2D" borderRadius={12} padding="$3" gap="$2">
              <XStack alignItems="center" justifyContent="space-between"><SizableText color="#B5EAE1" size="$2">Leg count</SizableText><SizableText color={aqua} fontWeight="700" size="$3">{legCount}</SizableText></XStack>
              <LegCountSlider value={legCount} onValueChange={setLegCount} />
              <XStack justifyContent="space-between"><SizableText color="#91BDB7" size="$1">{MIN_LEGS}</SizableText><SizableText color="#91BDB7" size="$1">{MAX_LEGS}</SizableText></XStack>
            </YStack>
            <YStack backgroundColor="#102D2D" borderRadius={12} padding="$3" gap="$3">
              <XStack alignItems="center" justifyContent="space-between"><SizableText color="#B5EAE1" size="$2">Body-part counts</SizableText><SizableText color="#91BDB7" size="$1">Choose exact totals</SizableText></XStack>
              {bodyPartCountOptions.map(({ key, label, min, max }) => <YStack key={key} gap="$1"><XStack alignItems="center" justifyContent="space-between"><SizableText color="#B5EAE1" size="$2">{label}</SizableText><SizableText color={aqua} fontWeight="700" size="$2">{bodyPartCounts[key]}</SizableText></XStack><BodyPartCountSlider label={`Set ${label.toLowerCase()} count`} min={min} max={max} value={bodyPartCounts[key]} onValueChange={(value) => setBodyPartCounts((current) => ({ ...current, [key]: value }))} /><XStack justifyContent="space-between"><SizableText color="#91BDB7" size="$1">{min}</SizableText><SizableText color="#91BDB7" size="$1">{max}</SizableText></XStack></YStack>)}
            </YStack>
            <LivePromptPreview scene={prompt} mood={mood} style={style} outfit={outfit} footwearChoice={selectedFootwear} accessory={accessory} hairstyle={hairstyle} eyeShape={eyeShape} pose={pose} expression={expression} fingersPerHand={fingersPerHand} armCount={armCount} legCount={legCount} bodyPartCounts={bodyPartCounts} promptText={livePrompt} />
            {error ? <Paragraph color="#FF8E8E">{error}</Paragraph> : null}
            <Button backgroundColor={aqua} color={ink} height={52} borderRadius={14} disabled={busy || !prompt.trim()} onPress={generate}>{busy ? 'Dreaming up your image…' : 'Generate artwork'}</Button>
          </YStack>
          {art ? <YStack gap="$3"><H3 color="white">Your new artwork</H3><Image source={{ uri: art }} accessibilityLabel="Generated Hatsune Miku artwork" style={{ width: '100%', aspectRatio: 1, borderRadius: 20, backgroundColor: '#192426' }} resizeMode="cover" /><XStack gap="$2"><Button flex={1} backgroundColor="#263436" color={aqua} height={48} onPress={saveArtwork} disabled={saving}><Save size={16} />{saving ? 'Saving…' : 'Save artwork'}</Button><Button flex={1} backgroundColor="#263436" color={aqua} height={48} onPress={shareArtwork}><Share2 size={16} />Share image link</Button></XStack><Button backgroundColor="#102D2D" color={aqua} height={48} onPress={() => downloadArtwork(art, prompt)}><Download size={16} />Download full-resolution original</Button>{savedNotice ? <Paragraph color={aqua}>{savedNotice}</Paragraph> : null}<Button backgroundColor="#263436" color="white" onPress={() => setArt('')}>Create another</Button></YStack> : null}
          <YStack gap="$3"><XStack alignItems="center" gap="$2"><Headphones color={aqua} size={18} /><H3 color="white" fontSize={20}>High-resolution art gallery</H3></XStack><Paragraph color="#91BDB7">Your saved images stay at their original resolution. Download an original file or reopen its prompt.</Paragraph>{savedArt.length ? <XStack flexWrap="wrap" gap="$3">{savedArt.map((item) => <YStack key={item.id} gap="$2" style={{ width: '47%' }}><Pressable accessibilityRole="button" accessibilityLabel={`Open prompt for ${item.scene}`} onPress={() => openSavedArt(item)}><YStack gap="$2"><Image source={{ uri: item.imageUrl }} accessibilityLabel={`Saved artwork: ${item.scene}`} style={{ width: '100%', aspectRatio: 0.9, borderRadius: 14, backgroundColor: '#263436' }} resizeMode="cover" /><SizableText color="#D5E0E0" size="$2" numberOfLines={2}>{item.scene}</SizableText><SizableText color="#91BDB7" size="$1">{item.style} · {item.pose}</SizableText></YStack></Pressable><Button backgroundColor="#102D2D" color={aqua} height={44} onPress={() => downloadArtwork(item.imageUrl, item.scene)}><Download size={15} />Download original</Button></YStack>)}</XStack> : <YStack backgroundColor="#192426" borderRadius={16} padding="$4" gap="$2" alignItems="center"><SizableText color="white" fontWeight="700">Your gallery is ready</SizableText><Paragraph color="#A7B4B5" textAlign="center">Generate an image and save it to add the original-resolution file here.</Paragraph></YStack>}</YStack>
          <YStack gap="$3"><XStack alignItems="center" justifyContent="space-between"><H3 color="white" fontSize={20}>Studio inspiration</H3><SizableText color="#809293" size="$2">Curated moods</SizableText></XStack><XStack gap="$3">{gallery.map((item) => <YStack key={item.title} flex={1} gap="$2"><Image source={{ uri: item.image }} accessibilityLabel={item.title} style={{ width: '100%', aspectRatio: 0.78, borderRadius: 14, backgroundColor: '#263436' }} resizeMode="cover" /><SizableText color="#D5E0E0" size="$2" numberOfLines={1}>{item.title}</SizableText></YStack>)}</XStack></YStack>
          <SizableText color="#718183" size="$1" textAlign="center">AI art may not reproduce finger counts perfectly on every generation.</SizableText>
        </YStack>
      </ScrollView>
    </Screen>
  );
}
