import { SVGAttributes } from 'react';
import { BrandMark } from '@/Components/BrandMark';

export default function ApplicationLogo(props: SVGAttributes<SVGSVGElement>) {
    return <BrandMark leaf="#1A1A1A" {...props} />;
}
