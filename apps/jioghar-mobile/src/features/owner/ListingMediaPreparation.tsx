import {useI18n} from '../../shared/ui/locale';
import { useRef, useState, type Dispatch, type SetStateAction } from 'react';
import { Image, Platform, Text, TextInput, View } from 'react-native';
import { pickFromCamera, pickListingImages, PickedEvidenceFile } from '../../shared/platform/mediaPicker';
import { Action, baseStyles as s, Copy, Heading, Panel } from '../../shared/ui/components';

type ListingMediaKind = 'photo' | 'floorPlan';

interface ListingMediaItem extends PickedEvidenceFile {
  kind: ListingMediaKind;
  caption: string;
}

export interface ListingMediaSelection {
  items: ListingMediaItem[];
  coverUri: string | null;
}

const imageTypes = ['image/jpeg', 'image/png', 'image/webp'];
const maximumBytes = 15 * 1024 * 1024;

export function ListingMediaPreparation({ selection, onChange, disabled }: {
  selection: ListingMediaSelection;
  onChange: Dispatch<SetStateAction<ListingMediaSelection>>;
  disabled: boolean;
}) {
 const {t:msg,status:uiStatus}=useI18n();

  const pending = useRef(false);
  const [picking, setPicking] = useState(false);
  const [message, setMessage] = useState('');
  const locked = picking || disabled;

  async function pick(kind: ListingMediaKind, useCamera = false) {
    if (pending.current || disabled) return;
    pending.current = true;
    setPicking(true);
    setMessage('');
    try {
      let files: PickedEvidenceFile[];
      if (useCamera) {
        const result = await pickFromCamera();
        if (result.denied) {
          setMessage('Camera access is unavailable. Choose an image from your photo library.');
          return;
        }
        files = result.file ? [result.file] : [];
      } else {
        files = await pickListingImages();
      }

      if (!files.length) return;
      const existingUris = new Set(selection.items.map(item => item.uri));
      const added: ListingMediaItem[] = [];
      let invalid = 0;
      let duplicate = 0;
      for (const file of files) {
        const size = file.sizeBytes;
        if (!imageTypes.includes(file.mimeType) || (size !== undefined && (size <= 0 || size > maximumBytes))) {
          invalid++;
        } else if (existingUris.has(file.uri)) {
          duplicate++;
        } else {
          existingUris.add(file.uri);
          added.push({ ...file, kind, caption: '' });
        }
      }
      onChange(current => {
        const items = [...current.items, ...added];
        return { items, coverUri: current.coverUri ?? items.find(item => item.kind === 'photo')?.uri ?? null };
      });
      setMessage([
        invalid ? 'Choose nonempty JPEG, PNG or WebP images up to 15 MiB.' : '',
        duplicate ? 'Images already in the selection were skipped.' : ''
      ].filter(Boolean).join(' '));
    } catch {
      setMessage('Could not open the picker. Try again or choose an image from your photo library.');
    } finally {
      pending.current = false;
      setPicking(false);
    }
  }

  function remove(uri: string, unreadable = false) {
    if (!selection.items.some(item => item.uri === uri)) return;
    onChange(current => {
      const items = current.items.filter(item => item.uri !== uri);
      const coverUri = current.coverUri === uri ? items.find(item => item.kind === 'photo')?.uri ?? null : current.coverUri;
      return { items, coverUri };
    });
    if (unreadable) setMessage('An unreadable image was removed. Choose a different file.');
  }

  function move(uri: string, direction: -1 | 1) {
    onChange(current => {
      const index = current.items.findIndex(item => item.uri === uri);
      const next = index + direction;
      if (index < 0 || next < 0 || next >= current.items.length) return current;
      const items = [...current.items];
      [items[index], items[next]] = [items[next], items[index]];
      return { ...current, items };
    });
  }

  return <Panel>
    <Heading>Property photos and floor plans</Heading>
    <Copy>Choose images you have permission to publish. Remove faces, documents, unit numbers and location metadata before selecting them.</Copy>
    <Copy>Files stay in this wizard until you leave it. JPEG, PNG or WebP up to 15 MiB per file.</Copy>
    <View style={s.row}>
      <Action label="Choose property photos" secondary disabled={locked} onPress={() => void pick('photo')}/>
      <Action label="Choose floor plan images" secondary disabled={locked} onPress={() => void pick('floorPlan')}/>
      {Platform.OS !== 'web' ? <Action label="Take a property photo" secondary disabled={locked} onPress={() => void pick('photo', true)}/> : null}
    </View>
    {message ? <Text style={s.error} accessibilityRole="alert">{message}</Text> : null}
    <Text style={s.status} accessibilityLiveRegion="polite">{selection.items.length} selected for local preview</Text>
    {selection.items.map((item, index) => <View key={item.uri} style={{gap: 8}}>
      <Text style={s.label}>{item.kind === 'photo' ? 'Property photo' : msg("gallery.plan")} {index + 1}</Text>
      <Image source={{uri:item.uri}} style={{width:'100%', height:180}} resizeMode="contain"
        accessible accessibilityLabel={item.kind === 'photo' ? 'Selected property photo' : 'Selected floor plan'}
        onError={() => remove(item.uri, true)}/>
      {item.uri === selection.coverUri ? <Copy>{msg("gallery.cover")}</Copy> : null}
      <TextInput style={s.input} accessibilityLabel={'Caption for image ' + (index + 1)} placeholder="Caption (optional)"
        value={item.caption} maxLength={120} editable={!locked}
        onChangeText={caption => onChange(current => ({
          ...current,
          items: current.items.map(candidate => candidate.uri === item.uri ? {...candidate, caption} : candidate)
        }))}/>
      <View style={s.row}>
        {item.kind === 'photo' && item.uri !== selection.coverUri
          ? <Action label={'Use image ' + (index + 1) + ' as cover'} secondary disabled={locked}
              onPress={() => onChange(current => current.items.some(candidate => candidate.uri === item.uri && candidate.kind === 'photo')
                ? {...current, coverUri:item.uri} : current)}/> : null}
        <Action label={'Move image ' + (index + 1) + ' earlier'} secondary disabled={locked || index === 0} onPress={() => move(item.uri, -1)}/>
        <Action label={'Move image ' + (index + 1) + ' later'} secondary disabled={locked || index === selection.items.length - 1} onPress={() => move(item.uri, 1)}/>
        <Action label={'Remove image ' + (index + 1)} secondary disabled={locked} onPress={() => remove(item.uri)}/>
      </View>
    </View>)}
  </Panel>;
}
