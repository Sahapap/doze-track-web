import { Button } from '@mui/material'
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function Home() {
  return (
    <main className="landing">
      <div className="welcome">
        <h1>แบบสอบถามการนอนหลับ</h1>
        <Button
          component={Link}
          to="/survey"
          state={{ personalInfo: true }}
          variant="contained"
          endIcon={<ArrowRight />}
          disableElevation
        >
          เริ่มทำแบบสอบถาม
        </Button>
      </div>
    </main>
  )
}
