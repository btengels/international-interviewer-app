import { useMemo } from 'react'
import {
  ComposableMap,
  Geographies,
  Geography,
  ZoomableGroup,
  Marker,
} from 'react-simple-maps'
import { COUNTRIES } from '../data/countries'
import type { Interview } from '../lib/types'

const GEO_URL = 'https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json'

interface Props {
  interviews: Interview[]
  onSelectInterview: (id: string) => void
}

interface PinData {
  country: string
  coordinates: [number, number]
  interviews: Interview[]
  flag: string
}

export default function MapView({ interviews, onSelectInterview }: Props) {
  const pins = useMemo(() => {
    const byCountry: Record<string, Interview[]> = {}
    for (const iv of interviews) {
      if (!byCountry[iv.country]) byCountry[iv.country] = []
      byCountry[iv.country].push(iv)
    }

    const result: PinData[] = []
    for (const [countryName, ivs] of Object.entries(byCountry)) {
      const c = COUNTRIES.find(cc => cc.name === countryName)
      if (c) {
        result.push({
          country: countryName,
          coordinates: c.coordinates,
          interviews: ivs,
          flag: c.flag,
        })
      }
    }
    return result
  }, [interviews])

  return (
    <div className="w-full h-full bg-slate-900">
      <ComposableMap
        projectionConfig={{ scale: 147, center: [0, 0] }}
        className="w-full h-full"
      >
        <ZoomableGroup>
          <Geographies geography={GEO_URL}>
            {({ geographies }) =>
              geographies.map(geo => (
                <Geography
                  key={geo.rsmKey}
                  geography={geo}
                  fill="#334155"
                  stroke="#475569"
                  strokeWidth={0.5}
                  style={{
                    default: { outline: 'none' },
                    hover: { fill: '#475569', outline: 'none' },
                    pressed: { outline: 'none' },
                  }}
                />
              ))
            }
          </Geographies>

          {pins.map(pin => {
            const latest = pin.interviews[pin.interviews.length - 1]
            return (
              <Marker
                key={pin.country}
                coordinates={pin.coordinates}
                onClick={() => onSelectInterview(latest.id)}
              >
                <g className="pin-glow cursor-pointer">
                  {latest.photo ? (
                    <>
                      <circle r={14} fill="#0f172a" />
                      <clipPath id={`clip-${latest.id}`}>
                        <circle r={12} />
                      </clipPath>
                      <image
                        href={latest.photo}
                        x={-12}
                        y={-12}
                        width={24}
                        height={24}
                        clipPath={`url(#clip-${latest.id})`}
                        preserveAspectRatio="xMidYMid slice"
                      />
                      <circle r={12} fill="none" stroke="#38bdf8" strokeWidth={2} />
                    </>
                  ) : (
                    <>
                      <circle r={10} fill="#38bdf8" opacity={0.3} />
                      <circle r={6} fill="#38bdf8" />
                    </>
                  )}
                  {pin.interviews.length > 1 && (
                    <>
                      <circle cx={10} cy={-10} r={8} fill="#7c3aed" />
                      <text
                        x={10}
                        y={-10}
                        textAnchor="middle"
                        dominantBaseline="central"
                        fill="white"
                        fontSize={9}
                        fontWeight="bold"
                      >
                        {pin.interviews.length}
                      </text>
                    </>
                  )}
                </g>
              </Marker>
            )
          })}
        </ZoomableGroup>
      </ComposableMap>
    </div>
  )
}
