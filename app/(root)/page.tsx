import { onBoardUser } from '@/modules/auth/actions';

async function Home() {
  await onBoardUser();
  return (
      <div>
      </div>
  );
};

export default Home;
