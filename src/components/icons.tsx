type IconProps = {
  size?: number;
};

export function PlayIcon({ size = 16 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true">
      <path fill="currentColor" d="M4 2.5v11l9-5.5-9-5.5Z" />
    </svg>
  );
}

export function PauseIcon({ size = 16 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true">
      <path fill="currentColor" d="M3.5 2.5h3v11h-3v-11Zm6 0h3v11h-3v-11Z" />
    </svg>
  );
}

export function SoundOnIcon({ size = 16 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true">
      <path
        fill="currentColor"
        d="M2 6.5h2.2L7.5 4v8L4.2 9.5H2v-3Zm7.1-.9a2.8 2.8 0 0 1 0 5l-.9-.9a1.6 1.6 0 0 0 0-3.2l.9-.9Zm1.7-1.8a5 5 0 0 1 0 8.6l-.95-.95a3.7 3.7 0 0 0 0-6.7l.95-.95Z"
      />
    </svg>
  );
}

export function SoundOffIcon({ size = 16 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true">
      <path
        fill="currentColor"
        d="M2 6.5h2.2L7.5 4v8L4.2 9.5H2v-3Zm11.2-2.7.9.9L12.4 8l1.7 1.7-.9.9L11.5 8.9 9.8 10.6l-.9-.9L10.6 8 8.9 6.3l.9-.9L11.5 7.1l1.7-1.7Z"
      />
    </svg>
  );
}

export function FolderIcon({ size = 16 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true">
      <path
        fill="currentColor"
        d="M1.5 3.5h4.2l1.3 1.3H14.5v8.2H1.5V3.5Zm1.2 2.5v5.8h10.6V6H1.5V4.7h4.5l1.3 1.3H14.5"
      />
    </svg>
  );
}

export function LinkIcon({ size = 16 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true">
      <path
        fill="currentColor"
        d="M6.4 9.6a2.8 2.8 0 0 1 0-4l1.5-1.5a2.8 2.8 0 1 1 4 4L10.7 9.3l-.9-.9 1.2-1.2a1.5 1.5 0 1 0-2.1-2.1L7.4 6.6a1.5 1.5 0 0 0 0 2.1l.9.9-.9.9Zm3.2-3.2a2.8 2.8 0 0 1 0 4L8.1 11.9a2.8 2.8 0 1 1-4-4l1.2-1.2.9.9-1.2 1.2a1.5 1.5 0 1 0 2.1 2.1l1.5-1.5a1.5 1.5 0 0 0 0-2.1l-.9-.9.9-.9Z"
      />
    </svg>
  );
}
