import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { usePerformance } from "@/hooks/usePerformance";
import { Badge } from "@/components/ui/badge";
import { Clock, CheckCircle, Edit } from "lucide-react";
import { useNavigate } from "react-router-dom";

const MyReviews = () => {
  const { useAssignments } = usePerformance();
  const { data: assignments, isLoading } = useAssignments();
  const navigate = useNavigate();

  const pendingAssignments = assignments?.filter((a: any) => a.status === 'pending') || [];
  const submittedAssignments = assignments?.filter((a: any) => a.status === 'submitted') || [];
  const today = new Date();

  if (isLoading) return <div className="p-8">Loading...</div>;

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-foreground">My Reviews</h1>
          <p className="text-muted-foreground mt-2">Fill in and submit performance reviews</p>
        </div>
        <div className="space-y-8">
          <div>
            <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2"><Clock className="h-6 w-6" />Pending ({pendingAssignments.length})</h2>
            <div className="grid gap-4">
              {pendingAssignments.length === 0 ? (
                <Card><CardContent className="p-8 text-center text-muted-foreground">No pending reviews.</CardContent></Card>
              ) : pendingAssignments.map((assignment: any) => {
                const isOverdue = assignment.due_at && new Date(assignment.due_at) < today;
                return (
                  <Card key={assignment.id} className="hover:shadow-md transition-shadow">
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <div>
                          <CardTitle className="text-lg">{assignment.perf_templates?.name || 'Review'}</CardTitle>
                          <p className="text-sm text-muted-foreground mt-1">Performance Review</p>
                          {assignment.due_at && <p className={`text-sm mt-1 ${isOverdue ? 'text-destructive font-semibold' : 'text-muted-foreground'}`}>Due Date: {new Date(assignment.due_at).toLocaleDateString('en-US')}</p>}
                        </div>
                        <Badge variant={isOverdue ? 'destructive' : 'outline'}>{isOverdue ? 'Overdue' : 'Pending'}</Badge>
                      </div>
                    </CardHeader>
                    <CardContent><Button onClick={() => navigate(`/perf/review/${assignment.id}`)} className="w-full"><Edit className="mr-2 h-4 w-4" />Fill Review</Button></CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
          <div>
            <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2"><CheckCircle className="h-6 w-6" />Submitted ({submittedAssignments.length})</h2>
            <div className="grid gap-4">
              {submittedAssignments.length === 0 ? (
                <Card><CardContent className="p-8 text-center text-muted-foreground">No reviews submitted yet.</CardContent></Card>
              ) : submittedAssignments.map((assignment: any) => (
                <Card key={assignment.id}>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div><CardTitle className="text-lg">{assignment.perf_templates?.name || 'Review'}</CardTitle><p className="text-sm text-muted-foreground mt-1">Performance Review</p></div>
                      <Badge>Submitted</Badge>
                    </div>
                  </CardHeader>
                  <CardContent><Button variant="outline" onClick={() => navigate(`/perf/review/${assignment.id}`)} className="w-full">View Review</Button></CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MyReviews;
