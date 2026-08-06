package cm.kamer.marketplace.security;

import org.springframework.security.authentication.AbstractAuthenticationToken;
import org.springframework.security.core.GrantedAuthority;

import java.util.Collection;

/**
 * Authentication token populated from the forwarded X-User-Id / X-User-Phone headers.
 * The Express gateway has already verified the Firebase token; we trust its forwarded identity.
 */
public class GatewayAuthToken extends AbstractAuthenticationToken {

    private final String uid;
    private final String phone;

    public GatewayAuthToken(String uid, String phone, Collection<? extends GrantedAuthority> authorities) {
        super(authorities);
        this.uid = uid;
        this.phone = phone;
        setAuthenticated(true);
    }

    @Override
    public Object getCredentials() { return null; }

    @Override
    public Object getPrincipal() { return uid; }

    public String getUid() { return uid; }

    public String getPhone() { return phone; }
}
