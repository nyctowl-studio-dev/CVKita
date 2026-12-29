import type { ProfileExample } from '../../models/landingModel'

interface ExampleProfileCardProps {
  profile: ProfileExample
}

export function ExampleProfileCard({ profile }: ExampleProfileCardProps) {
  return (
    <aside class="profile-card" aria-label="Contoh profil pelamar">
      <p class="profile-card-tag">Contoh profil</p>

      <div class="profile-header">
        <div>
          <h2 class="profile-name">{profile.name}</h2>
          <p class="profile-city">{profile.city}</p>
        </div>
        <span class="status">{profile.status}</span>
      </div>

      <div class="profile-block">
        <ul class="profile-list">
          {profile.history.map((item) => (
            <li key={item.id} class="profile-history-item">
              <div class="profile-history-top">
                <p class="profile-role">{item.role}</p>
                <span class="profile-rating">{item.rating}</span>
              </div>
              <p class="profile-company">{item.company}</p>
              <p class="meta-text tabular-nums">{item.period}</p>
            </li>
          ))}
        </ul>

        <blockquote class="profile-comment">
          <p class="profile-comment-text">{profile.ownerComment.text}</p>
          <footer class="profile-comment-author">{profile.ownerComment.author}</footer>
        </blockquote>

        <p class="profile-skills">{profile.skills.join(', ')}</p>
      </div>
    </aside>
  )
}
