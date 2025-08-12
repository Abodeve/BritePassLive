import { supabase } from '../lib/supabase';
import { Platform } from 'react-native';

export const uploadAvatarToSupabase = async (
  uri: string,
  fileName: string
): Promise<string> => {
  console.log('[uploadAvatarToSupabase] Uploading for platform:', Platform.OS);

  if (Platform.OS === 'web') {
    // ✅ Web: Use Blob upload
    const response = await fetch(uri);
    if (!response.ok) throw new Error(`Failed to fetch image: ${response.statusText}`);
    const blob = await response.blob();
    console.log('[uploadAvatarToSupabase] Web Blob size:', blob.size);

    const { data, error } = await supabase.storage
      .from('avatars')
      .upload(fileName, blob, {
        contentType: 'image/jpeg',
        upsert: true,
      });

    if (error) {
      console.error('[uploadAvatarToSupabase] Web Upload error:', error);
      throw error;
    }
  } else {
    // ✅ Native (iOS/Android): Use fetch + FormData + token
    const formData = new FormData();
    formData.append('file', {
      uri,
      name: fileName,
      type: 'image/jpeg',
    } as any);

    const { data: sessionData } = await supabase.auth.getSession();
    const token = sessionData?.session?.access_token;

    const res = await fetch(
      `https://lzdxiifubonizjhtpesq.supabase.co/storage/v1/object/avatars/${fileName}`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'x-upsert': 'true',
        },
        body: formData,
      }
    );

    if (!res.ok) {
      const text = await res.text();
      console.error('[uploadAvatarToSupabase] Native Upload failed:', text);
      throw new Error(`Supabase upload failed: ${res.status}`);
    }
  }

  // ✅ Retrieve public URL (shared across platforms)
  const { data: publicUrlData, error: urlError } = supabase.storage
    .from('avatars')
    .getPublicUrl(fileName);

  if (urlError) {
    console.error('[uploadAvatarToSupabase] URL error:', urlError);
    throw urlError;
  }

  return publicUrlData.publicUrl;
};