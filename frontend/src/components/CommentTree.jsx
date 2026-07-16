import { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { formatDate } from '../utils/format';
import api from '../api/api';
import { toast } from 'react-toastify';
import { FaReply, FaEdit, FaTrash } from 'react-icons/fa';

const CommentNode = ({ comment, tacPhamId, onPosted, depth = 0 }) => {
  const { user } = useContext(AuthContext);
  const [replying, setReplying] = useState(false);
  const [editing, setEditing] = useState(false);
  const [content, setContent] = useState('');
  const [editContent, setEditContent] = useState(comment.noi_dung);
  const [loading, setLoading] = useState(false);

  const isOwner = user && Number(user.id) === Number(comment.nguoi_dung_id);
  const isAdmin = user && user.role === 'admin';
  const canManage = isOwner || isAdmin;

  const handleReply = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error('Bạn phải đăng nhập để bình luận!');
      return;
    }
    if (!content.trim()) return;

    setLoading(true);
    try {
      await api.post('/binhluan', {
        tac_pham_id: tacPhamId,
        noi_dung: content.trim(),
        parent_id: comment.id
      });
      setContent('');
      setReplying(false);
      toast.success('Đã gửi phản hồi!');
      onPosted();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Không thể gửi phản hồi');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = async (e) => {
    e.preventDefault();
    if (!editContent.trim()) return;

    setLoading(true);
    try {
      await api.put(`/binhluan/${comment.id}`, { noi_dung: editContent.trim() });
      setEditing(false);
      toast.success('Đã cập nhật bình luận!');
      onPosted();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Không thể cập nhật bình luận');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Xóa bình luận này? Mọi phản hồi bên trong cũng sẽ bị xóa.')) return;

    try {
      await api.delete(`/binhluan/${comment.id}`);
      toast.success('Đã xóa bình luận!');
      onPosted();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Không thể xóa bình luận');
    }
  };

  return (
    <div
      className="mt-3"
      style={{
        marginLeft: depth > 0 ? 28 : 0,
        borderLeft: depth > 0 ? '2px solid #444' : 'none',
        paddingLeft: depth > 0 ? 14 : 0
      }}
    >
      <div className="d-flex justify-content-between align-items-start">
        <div>
          <strong className="text-white">{comment.ten_nguoi_dung}</strong>{' '}
          <small className="text-muted">{formatDate(comment.created_at)}</small>
        </div>
      </div>

      {editing ? (
        <form onSubmit={handleEdit} className="mt-2 d-flex gap-2">
          <input
            type="text"
            className="form-control form-control-sm bg-dark text-white border-secondary"
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
            autoFocus
          />
          <button className="btn btn-sm btn-danger" disabled={loading}>Lưu</button>
          <button
            type="button"
            className="btn btn-sm btn-outline-secondary"
            onClick={() => { setEditing(false); setEditContent(comment.noi_dung); }}
          >
            Hủy
          </button>
        </form>
      ) : (
        <p className="mb-1 mt-1">{comment.noi_dung}</p>
      )}

      <div className="d-flex gap-3">
        <button
          className="btn btn-sm btn-link text-danger p-0"
          onClick={() => setReplying(!replying)}
        >
          <FaReply className="me-1" /> Phản hồi
        </button>

        {canManage && !editing && (
          <>
            <button
              className="btn btn-sm btn-link text-info p-0"
              onClick={() => setEditing(true)}
            >
              <FaEdit className="me-1" /> Sửa
            </button>
            <button
              className="btn btn-sm btn-link text-secondary p-0"
              onClick={handleDelete}
            >
              <FaTrash className="me-1" /> Xóa
            </button>
          </>
        )}
      </div>

      {replying && (
        <form onSubmit={handleReply} className="mt-2 d-flex gap-2">
          <input
            type="text"
            className="form-control form-control-sm bg-dark text-white border-secondary"
            placeholder="Viết phản hồi..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            autoFocus
          />
          <button className="btn btn-sm btn-danger" disabled={loading}>
            Gửi
          </button>
        </form>
      )}

      {comment.replies && comment.replies.length > 0 && (
        <div>
          {comment.replies.map((reply) => (
            <CommentNode
              key={reply.id}
              comment={reply}
              tacPhamId={tacPhamId}
              onPosted={onPosted}
              depth={depth + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
};

const CommentTree = ({ comments, tacPhamId, onPosted }) => {
  if (!comments || comments.length === 0) {
    return <p className="text-muted">Chưa có bình luận nào. Hãy là người đầu tiên!</p>;
  }

  return (
    <div>
      {comments.map((comment) => (
        <CommentNode
          key={comment.id}
          comment={comment}
          tacPhamId={tacPhamId}
          onPosted={onPosted}
        />
      ))}
    </div>
  );
};

export default CommentTree;
