import DonationDetails from '@/features/fundraising/components/donationDetails'
import { IMAGE_URL } from '@/constants/urls'
import { Metadata } from 'next'

type Props = {
    params: Promise<{ slug: string }>
    searchParams?: Promise<{ [key: string]: string | string[] | undefined }>
}


export async function generateMetadata(props: Props): Promise<Metadata> {
  const params = await props.params;
  // read route params
  const id = params.slug
  const url = process.env.NEXT_PUBLIC_BASE_URL as string

  // fetch data
  let product: any
  try {
    product = await fetch(url + "/fund-raiser/search?id=" + id, {
      // headers: myHeaders,
      method: 'GET'
    }).then((res) => res.json()) 
  } catch (error) {
    console.log(error);
  }

  // optionally access and extend (rather than replace) parent metadata
  // const previousImages = (await parent).openGraph?.images || [] 

  return {
    title: product?.content?.length > 0 ? product?.content[0]?.name : "",
    description: product?.content?.length > 0 ? product?.content[0]?.description : "",
    openGraph: {
      title: product?.content?.length > 0 ? product?.content[0]?.name : "",
      description: product?.content?.length > 0 ? product?.content[0]?.description : "",
      images: [{
        url: IMAGE_URL + (product?.content?.length > 0 ? product?.content[0]?.bannerImage : ""),
      }],
    },
  }
}

export default async function DonationDetail(props: Props) {
  const params = await props.params;
  // read route params
  const id = params.slug

  return (
      <div style={{ width: '100%', overflowY: 'auto' }} >
          <DonationDetails id={id} />
      </div>
  )
}
