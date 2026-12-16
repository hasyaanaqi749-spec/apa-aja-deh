import { renderPwaIcon } from '@/lib/pwa/renderPwaIcon';

export function GET() {
  return renderPwaIcon(512, false);
}