"use client";

import { useLocation, Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Frown } from "lucide-react";

const NotFound = () => {
  const location = useLocation();

  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <Card className="max-w-md w-full p-8 text-center shadow-xl border-none rounded-[2.5rem] animate-fade-in-up">
        <CardHeader className="flex flex-col items-center">
          <Frown className="h-20 w-20 text-primary mb-4" aria-hidden="true" />
          <CardTitle className="text-5xl font-black font-lora tracking-tighter mb-2">404</CardTitle>
          <CardDescription className="text-xl text-muted-foreground font-medium">
            We could not find{" "}
            <span className="font-mono text-base break-all">{location.pathname}</span>. It may have
            moved, or the link may have a typo.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-3">
          <Button size="lg" className="rounded-xl font-black shadow-lg w-full" asChild>
            <a href="/next">Book the next session</a>
          </Button>
          <div className="grid grid-cols-2 gap-3 w-full">
            <Button variant="outline" className="rounded-xl font-bold" asChild>
              <Link to="/sessions">Sessions</Link>
            </Button>
            <Button variant="outline" className="rounded-xl font-bold" asChild>
              <Link to="/resources">The Library</Link>
            </Button>
          </div>
          <Button variant="ghost" className="rounded-xl font-bold w-full" onClick={() => window.history.back()}>
            Go back
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default NotFound;