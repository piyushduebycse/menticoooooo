const DOWNLOAD_URL = '/api/pdf/social-freedom?download=1&link=1';
async function downloadError(response) {
  const data = await response.json().catch(() => ({}));
  return new Error(data.error || (response.status === 401 || response.status === 403
    ? 'Please reopen the purchase link in your confirmation email, or contact support with your payment ID.'
    : 'Please try downloading again. You do not need to pay again.'));
}
export async function downloadPublication({ accessToken, signal, fetcher = fetch }) {
  if (!accessToken) throw new Error('Open the purchase link in your confirmation email to download your field guide.');
  const headers = { Authorization: `Bearer ${accessToken}` };
  const response = await fetcher(DOWNLOAD_URL, { headers, signal, cache: 'no-store' });
  if (!response.ok) throw await downloadError(response);

  // Local development without R2 serves the fixture directly.
  if (response.status === 200 && response.headers.get('Content-Type')?.split(';')[0] === 'application/pdf') {
    return response.blob();
  }
  const data = await response.json().catch(() => null);
  let url;
  try {
    url = new URL(data?.url);
  } catch {
    throw new Error('Could not prepare your download. Please retry.');
  }
  if (url.protocol !== 'https:' || !url.hostname.endsWith('.r2.cloudflarestorage.com')) {
    throw new Error('Could not verify your download link. Please retry.');
  }
  return url.href;
}
