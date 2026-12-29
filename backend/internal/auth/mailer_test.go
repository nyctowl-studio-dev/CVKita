package auth

import "testing"

func TestNewSMTPMailer(t *testing.T) {
	m := NewSMTPMailer("127.0.0.1", "1025", "no-reply@cvkita.local")

	if m.Host != "127.0.0.1" {
		t.Errorf("Host = %q, ingin 127.0.0.1", m.Host)
	}
	if m.Port != "1025" {
		t.Errorf("Port = %q, ingin 1025", m.Port)
	}
	if m.From != "no-reply@cvkita.local" {
		t.Errorf("From = %q, ingin no-reply@cvkita.local", m.From)
	}
}

func TestSMTPMailerImplementsMailer(t *testing.T) {
	var _ Mailer = (*SMTPMailer)(nil)
}
