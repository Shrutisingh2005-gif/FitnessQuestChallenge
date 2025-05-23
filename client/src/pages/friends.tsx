import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { BottomNavigation } from "@/components/bottom-navigation";
import { FriendCard } from "@/components/friend-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Users, UserPlus, Search, Check, X } from "lucide-react";

export default function Friends() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchUsername, setSearchUsername] = useState("");

  const { data: friends } = useQuery({
    queryKey: ["/api/friends"],
  });

  const { data: friendRequests } = useQuery({
    queryKey: ["/api/friends/requests"],
  });

  const sendFriendRequest = useMutation({
    mutationFn: async (username: string) => {
      return apiRequest("POST", "/api/friends/request", { username });
    },
    onSuccess: () => {
      toast({
        title: "Friend request sent!",
        description: "Your friend request has been sent successfully.",
      });
      setSearchUsername("");
    },
    onError: (error: any) => {
      toast({
        title: "Failed to send request",
        description: error.message || "Please check the username and try again.",
        variant: "destructive",
      });
    },
  });

  const respondToRequest = useMutation({
    mutationFn: async ({ requestId, action }: { requestId: number; action: "accept" | "reject" }) => {
      return apiRequest("POST", `/api/friends/requests/${requestId}/${action}`);
    },
    onSuccess: (_, { action }) => {
      queryClient.invalidateQueries({ queryKey: ["/api/friends"] });
      queryClient.invalidateQueries({ queryKey: ["/api/friends/requests"] });
      toast({
        title: action === "accept" ? "Friend added!" : "Request declined",
        description: action === "accept" 
          ? "You're now friends and can challenge each other!" 
          : "Friend request has been declined.",
      });
    },
  });

  const createFriendChallenge = useMutation({
    mutationFn: async ({ friendId, challengeId }: { friendId: number; challengeId: number }) => {
      return apiRequest("POST", "/api/friend-challenges", {
        challengedId: friendId,
        challengeId,
      });
    },
    onSuccess: () => {
      toast({
        title: "Challenge sent!",
        description: "Your friend has been challenged. Let the competition begin!",
      });
    },
  });

  const handleSendRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchUsername.trim()) {
      sendFriendRequest.mutate(searchUsername.trim());
    }
  };

  const handleChallengeFriend = (friendId: number) => {
    // For now, we'll use a default challenge. In a real app, this would open a challenge selection modal
    const defaultChallengeId = 1; // Push-up challenge
    createFriendChallenge.mutate({ friendId, challengeId: defaultChallengeId });
  };

  return (
    <div className="mobile-container">
      {/* Header */}
      <div className="gradient-primary px-6 py-6 text-white">
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
            <Users className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Friends</h1>
            <p className="text-sm opacity-90">Connect and compete with friends</p>
          </div>
        </div>
      </div>

      <div className="px-6 py-4">
        <Tabs defaultValue="friends" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="friends">Friends</TabsTrigger>
            <TabsTrigger value="requests">
              Requests
              {friendRequests && friendRequests.length > 0 && (
                <span className="ml-1 bg-error text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {friendRequests.length}
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger value="add">Add</TabsTrigger>
          </TabsList>

          <TabsContent value="friends" className="space-y-4 mt-6">
            {friends && friends.length > 0 ? (
              <div className="space-y-3">
                {friends.map((friendship: any) => (
                  <FriendCard
                    key={friendship.friend.id}
                    friend={friendship.friend}
                    onChallenge={handleChallengeFriend}
                  />
                ))}
              </div>
            ) : (
              <Card className="shadow-lg border-0">
                <CardContent className="p-6 text-center">
                  <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-600 mb-2">No Friends Yet</h3>
                  <p className="text-gray-500">Add friends to start challenging each other!</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="requests" className="space-y-4 mt-6">
            {friendRequests && friendRequests.length > 0 ? (
              <div className="space-y-3">
                {friendRequests.map((request: any) => (
                  <Card key={request.id} className="shadow-lg border-0">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <Avatar className="w-12 h-12">
                            <AvatarFallback className="bg-primary text-white font-semibold">
                              {request.requester.username.charAt(0).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <h3 className="font-semibold text-dark">{request.requester.username}</h3>
                            <p className="text-sm text-gray-600">wants to be friends</p>
                          </div>
                        </div>
                        
                        <div className="flex space-x-2">
                          <Button
                            onClick={() => respondToRequest.mutate({ requestId: request.id, action: "accept" })}
                            disabled={respondToRequest.isPending}
                            size="sm"
                            className="bg-success hover:bg-success/90 text-white"
                          >
                            <Check className="w-4 h-4" />
                          </Button>
                          <Button
                            onClick={() => respondToRequest.mutate({ requestId: request.id, action: "reject" })}
                            disabled={respondToRequest.isPending}
                            size="sm"
                            variant="outline"
                            className="border-error text-error hover:bg-error hover:text-white"
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="shadow-lg border-0">
                <CardContent className="p-6 text-center">
                  <UserPlus className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-600 mb-2">No Friend Requests</h3>
                  <p className="text-gray-500">No pending friend requests at the moment.</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="add" className="space-y-4 mt-6">
            <Card className="shadow-lg border-0">
              <CardHeader>
                <CardTitle className="text-lg text-dark flex items-center space-x-2">
                  <Search className="w-5 h-5" />
                  <span>Add Friends</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSendRequest} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Username
                    </label>
                    <Input
                      value={searchUsername}
                      onChange={(e) => setSearchUsername(e.target.value)}
                      placeholder="Enter username to add as friend"
                      className="w-full"
                    />
                  </div>
                  
                  <Button
                    type="submit"
                    disabled={!searchUsername.trim() || sendFriendRequest.isPending}
                    className="w-full bg-primary hover:bg-primary/90 text-white font-semibold py-3 rounded-xl btn-active"
                  >
                    {sendFriendRequest.isPending ? "Sending..." : "Send Friend Request"}
                  </Button>
                </form>
              </CardContent>
            </Card>

            <Card className="shadow-lg border-0">
              <CardContent className="p-6">
                <h3 className="font-semibold text-dark mb-3">Tips for Finding Friends</h3>
                <ul className="text-sm text-gray-600 space-y-2">
                  <li>• Ask friends for their GamifyFit username</li>
                  <li>• Share your username: <span className="font-mono bg-gray-100 px-2 py-1 rounded">@yourUsername</span></li>
                  <li>• Join fitness communities to meet new workout partners</li>
                  <li>• Challenge friends to stay motivated together</li>
                </ul>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      <BottomNavigation />
    </div>
  );
}
