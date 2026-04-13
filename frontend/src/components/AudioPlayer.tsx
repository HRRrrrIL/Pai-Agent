import { Card, Typography } from 'antd';

const { Text } = Typography;

function AudioPlayer({ audioUrl }: { audioUrl: string }) {
  if (!audioUrl) return null;
  return (
    <Card size="small" title="AI 播客播放">
      <Text copyable>{audioUrl}</Text>
      <audio controls style={{ width: '100%', marginTop: 12 }}>
        <source src={audioUrl} />
      </audio>
    </Card>
  );
}

export default AudioPlayer;
