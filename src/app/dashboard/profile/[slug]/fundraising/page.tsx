import ProfileView from "@/features/profile/components/ProfileView";

export default async function ProfileFundraisingPage(props: {
  params: Promise<{ slug: string }>;
}) {
  const params = await props.params;
  return <ProfileView userIdSlug={params.slug} initialTab="fundraising" />;
}
