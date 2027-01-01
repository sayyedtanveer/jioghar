import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';

export interface PickedEvidenceFile {
  uri: string;
  name: string;
  mimeType: string;
  sizeBytes?: number;
}

function asPickedImage(asset: ImagePicker.ImagePickerAsset): PickedEvidenceFile {
  const extension = asset.uri.split('?')[0].split('.').pop()?.toLowerCase();
  const fileTypes: Record<string, string> = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };
  return {
    uri: asset.uri,
    name: asset.fileName ?? (extension && fileTypes[extension] ? 'Selected image.' + extension : 'Selected image'),
    mimeType: asset.mimeType ?? fileTypes[extension ?? ''] ?? '',
    sizeBytes: asset.fileSize
  };
}

export async function pickListingImages(): Promise<PickedEvidenceFile[]> {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsMultipleSelection: true,
    exif: false
  });
  return result.canceled ? [] : result.assets.map(asPickedImage);
}

/**
 * Permission-on-use camera/gallery/document picker with denied fallback (MOB-008 / M-002).
 */
export async function pickFromCamera(): Promise<{ file?: PickedEvidenceFile; denied?: boolean }> {
  const perm = await ImagePicker.requestCameraPermissionsAsync();
  if (!perm.granted) {
    return { denied: true };
  }
  const result = await ImagePicker.launchCameraAsync({
    mediaTypes: ['images'],
    quality: 0.85,
    exif: false
  });
  if (result.canceled || result.assets.length === 0) return {};
  return { file: asPickedImage(result.assets[0]) };
}

export async function pickDocumentFile(): Promise<PickedEvidenceFile | null> {
  const res = await DocumentPicker.getDocumentAsync({
    type: ['application/pdf', 'image/jpeg', 'image/png'],
    copyToCacheDirectory: true
  });
  if (res.canceled || res.assets.length === 0) return null;
  const asset = res.assets[0];
  return {
    uri: asset.uri,
    name: asset.name,
    mimeType: asset.mimeType ?? 'application/pdf',
    sizeBytes: asset.size
  };
}
