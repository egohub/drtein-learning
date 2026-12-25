import { Link } from 'react-router';
import { Curve } from '@drtein/ui';
import { useI18n } from '@drtein/i18n';
import { useDemo } from '../services/demoStore.js';
import { courseProgress, findCourse } from '../services/studentService.js';
import { Progress } from './parts.jsx';

export default function CourseProgressList({ ids, headingLevel: Heading = 'h2' }) {
  const { t, pick } = useI18n();
  const done = useDemo((s) => s.done);
  return (
    <ul className="my-courses">
      {ids.map((id) => {
        const course = findCourse(id);
        const { finished, total, percent } = courseProgress(id, done);
        return (
          <li key={id}>
            <div className="my-courses__art"><Curve name={course.curve} tone={course.tone} /></div>
            <div>
              <Heading><Link to={`/learn/course/${id}`}>{pick(course.title)}</Link></Heading>
              <p>{t('lesson.courseProgress', { total, done: finished })}</p>
              <Progress percent={percent} label={t('lesson.progress')} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
