import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Shield, Eye } from 'lucide-react';

const Index = () => {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4">
      <div className="mb-8 flex h-28 w-28 items-center justify-center rounded-2xl bg-primary/10 p-2">
        <img src="/logo.svg" alt="Cricket Vision logo" className="h-full w-full object-contain" />
      </div>
      <h1 className="mb-2 text-4xl font-bold">
        <span className="gradient-text">CricketElite</span>
      </h1>
      <p className="mb-10 max-w-md text-center text-muted-foreground">
        Enterprise-grade cricket scouting &amp; analytics platform. Select your portal below.
      </p>
      <div className="flex gap-4">
        <Link to="/admin/login">
          <Button size="lg" className="gap-2">
            <Shield className="h-4 w-4" />
            Admin Portal
          </Button>
        </Link>
        <Link to="/scout/login">
          <Button size="lg" variant="outline" className="gap-2 border-accent text-accent hover:bg-accent/10">
            <Eye className="h-4 w-4" />
            Scout Portal
          </Button>
        </Link>
      </div>
    </div>
  );
};

export default Index;
